/* Logique du défi « Description produit caméléon » : calculs, textes de référence, vérification des chiffres.
   Aucune dépendance au DOM : utilisée par le navigateur (window.Logique), par le serveur et par les tests. */
(function (racine) {
  "use strict";
  const L = racine;

  L.PROFILS = ["debutant", "intermediaire", "expert"];
  L.LIBELLES_PROFIL = { debutant: "Débutant", intermediaire: "Intermédiaire", expert: "Expert" };

  // Champs qui décrivent la technique. S'il y en a au moins SEUIL_TECHNIQUE dans le fichier,
  // la fiche prend la mise en page technique ; sinon la mise en page simple.
  L.CHAMPS_TECHNIQUES = ["transmission", "freins", "pneus", "fourche", "cadrePoidsM", "poidsM", "charge", "pneusMax"];
  L.SEUIL_TECHNIQUE = 3;

  // Note corrigée : la moyenne du catalogue compte pour autant d'avis fictifs.
  L.POIDS_REFERENCE_AVIS = 100;

  const MOTIF_NOMBRE = /\d+(?:[.,]\d+)?/g;

  // Conseils généraux par pratique. Ils ne viennent pas du fichier et sont affichés comme tels.
  L.CONSEILS_PRATIQUE = {
    badminton: "Beaucoup d'appuis et de changements de direction : regardez les zones renforcées, talon et pointe.",
    frescobol: "Jeu de plein air, souvent sur sable ou sol dur : pensez à l'entretien indiqué dans la fiche.",
    padel: "Déplacements latéraux fréquents : le maintien du pied est un point à surveiller.",
    racquetball: "Sport en salle avec des sollicitations répétées : regardez les zones de frottement.",
    speedball: "Courses et arrêts fréquents : le talon et la pointe renforcés sont les zones à regarder.",
    squash: "Déplacements rapides sur sol de salle : vérifiez le maintien du pied dans la chaussure.",
    tennis: "Déplacements courts et arrêts fréquents : le talon et la pointe renforcés sont les zones à regarder.",
    cyclotourisme: "Longues sorties : entretenez le vélo après chaque sortie, en suivant la section Atelier et entretien.",
    gravel: "Chemins et routes mélangés : vérifiez la largeur des pneus et la charge avant de partir."
  };

  // ----- Nombres au format français -----
  L.lireNombre = (valeur) => {
    if (typeof valeur === "number") return valeur;
    const texte = String(valeur ?? "").replace(/\s/g, "").replace(",", ".");
    const m = texte.match(/-?\d+(\.\d+)?/);
    return m ? parseFloat(m[0]) : NaN;
  };
  L.decimalFr = (n) => String(n).replace(".", ",");
  L.nombreFr = (n, decimales = 0) => {
    if (typeof n !== "number" || !Number.isFinite(n)) return "—";
    const [entier, decimal] = n.toFixed(decimales).split(".");
    const groupes = entier.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    return decimal ? groupes + "," + decimal : groupes;
  };
  L.euros = (n) => L.nombreFr(n, Number.isInteger(n) ? 0 : 2) + " €";

  // ----- Avis : note corrigée et niveau de confiance -----
  // Ce fichier ne contient ni texte d'avis ni date : le tri porte sur la note et le nombre d'avis.
  L.moyenneCatalogue = (produits) => {
    const notes = Object.values(produits).map((p) => p.avis.notation);
    return notes.reduce((somme, n) => somme + n, 0) / notes.length;
  };
  L.noteCorrigee = (avis, moyenne) => {
    const n = avis.count;
    const m = L.POIDS_REFERENCE_AVIS;
    return Math.round(((n * avis.notation + m * moyenne) / (n + m)) * 100) / 100;
  };
  L.confiance = (nombre) => {
    if (nombre >= 500) return { niveau: "tres-nombreux", libelle: "Très nombreux avis" };
    if (nombre >= 30) return { niveau: "nombreux", libelle: "Avis nombreux" };
    return { niveau: "peu-nombreux", libelle: "Peu d'avis" };
  };
  L.trier = (ids, produits, cle, moyenne) => {
    const copie = ids.slice();
    if (cle === "avis") return copie.sort((a, b) => produits[b].avis.count - produits[a].avis.count);
    if (cle === "prix") return copie.sort((a, b) => produits[a].prix - produits[b].prix);
    const score = (id) => L.noteCorrigee(produits[id].avis, moyenne);
    return copie.sort((a, b) => score(b) - score(a));
  };

  // ----- Mise en page selon le fichier -----
  L.gabarit = (produit) => {
    const renseignes = L.CHAMPS_TECHNIQUES.filter((cle) => produit[cle] !== null && produit[cle] !== undefined && produit[cle] !== "");
    return {
      type: renseignes.length >= L.SEUIL_TECHNIQUE ? "technique" : "simple",
      champs: renseignes.length,
      seuil: L.SEUIL_TECHNIQUE
    };
  };

  // ----- Tailles, hauteurs et lots -----
  L.plageHauteurs = (produit) => {
    const avec = produit.tailles.filter((t) => Array.isArray(t.hauteur));
    if (!avec.length) return null;
    return {
      min: Math.min(...avec.map((t) => t.hauteur[0])),
      max: Math.max(...avec.map((t) => t.hauteur[1]))
    };
  };
  // Premier groupe qui contient la taille : en cas de chevauchement, le plus petit (conseil du guide).
  L.tailleParHauteur = (produit, cm) =>
    produit.tailles.find((t) => Array.isArray(t.hauteur) && cm >= t.hauteur[0] && cm <= t.hauteur[1]) || null;
  L.groupePointure = (produit, pointure) =>
    produit.tailles.find((t) => {
      const bornes = String(t.label).split("/").map(Number);
      return bornes.length === 2 && pointure >= bornes[0] && pointure <= bornes[1];
    }) || null;
  L.pairesParLot = (produit) => {
    const m = String(produit.lot || "").match(/(\d+)\s+paire/);
    return m ? parseInt(m[1], 10) : 1;
  };
  L.totalLots = (produit, lots) => ({
    paires: lots * L.pairesParLot(produit),
    prix: Math.round(produit.prix * lots * 100) / 100
  });

  // ----- Composition : « 79.0% Coton, 1.0% Élasthanne… » -----
  L.composition = (texte) => {
    const resultat = [];
    const motif = /(\d+(?:[.,]\d+)?)\s*%\s*([^,]+)/g;
    let m;
    while ((m = motif.exec(String(texte || "")))) {
      resultat.push({ pourcentage: parseFloat(m[1].replace(",", ".")), matiere: m[2].trim().replace(/\.$/, "") });
    }
    return resultat;
  };
  L.compositionFr = (texte) =>
    L.composition(texte).map((s) => L.nombreFr(s.pourcentage, 1) + " % " + s.matiere.toLowerCase()).join(", ");

  // ----- Vérification des chiffres : un chiffre absent du fichier est un chiffre inventé -----
  L.chiffresDuFichier = (produit) => {
    const ensemble = new Set();
    (JSON.stringify(produit).match(MOTIF_NOMBRE) || []).forEach((n) => {
      ensemble.add(n);
      ensemble.add(n.replace(".", ","));
      ensemble.add(n.replace(",", "."));
      const entier = n.match(/^(\d+)[.,]0+$/);
      if (entier) ensemble.add(entier[1]);
    });
    return ensemble;
  };
  // Les chiffres isolés (3 paires, 2 roues…) sont tolérés ; tout nombre d'au moins deux chiffres doit figurer dans le fichier.
  L.chiffresInconnus = (texte, ensemble) => {
    const normal = String(texte || "").replace(/(\d)[\s  ](?=\d{3}(?!\d))/g, "$1");
    const inconnus = [];
    (normal.match(MOTIF_NOMBRE) || []).forEach((n) => {
      if (n.replace(/\D/g, "").length < 2) return;
      const base = n.replace(/^(\d+)[.,]0+$/, "$1");
      const connu = ensemble.has(n) || ensemble.has(n.replace(",", ".")) || ensemble.has(n.replace(".", ",")) || ensemble.has(base);
      if (!connu && !inconnus.includes(n)) inconnus.push(n);
    });
    return inconnus;
  };

  // ----- Textes de référence : construits uniquement à partir du fichier, sans IA -----
  function resumeGravel(p, profil) {
    const hauteurs = p.tailles
      .filter((t) => Array.isArray(t.hauteur))
      .map((t) => t.label + " : de " + t.hauteur[0] + " à " + t.hauteur[1] + " cm");
    const r = { accroche: p.accroche, points: [], conseils: [], glossaire: [] };
    if (profil === "debutant") {
      r.points = [
        "Un " + p.nature + " de la marque " + p.marque + ", couleur " + p.couleur + ". Niveau indiqué dans le fichier : " + p.niveau + ".",
        "Il roule avec une transmission : " + p.transmission + ".",
        "Il freine avec : " + p.freins + ".",
        "Les pneus sont : " + p.pneus + ". Le cadre accepte des pneus jusqu'à " + p.pneusMax + " de large."
      ];
      r.conseils = [
        "Avant d'acheter, comparez votre taille avec le tableau des hauteurs de cette fiche.",
        p.charge + ".",
        p.entretien
      ];
      r.glossaire = [
        { terme: "Gravel", definition: "Vélo polyvalent, pensé pour rouler sur route et sur chemin." },
        { terme: "Freins à disque hydrauliques", definition: "Le disque est fixé au centre de la roue ; le levier transmet l'effort par un liquide." },
        { terme: "Tubeless ready", definition: "Pneu prévu pour rouler sans chambre à air, avec un liquide d'étanchéité." },
        { terme: "Fourche", definition: "Pièce avant qui guide la roue avant et absorbe une partie des chocs." }
      ];
    } else if (profil === "intermediaire") {
      r.points = [
        "Cadre : " + p.composition.replace("Cadre: ", "") + ", " + p.cadrePoidsM + " en taille M.",
        "Poids du vélo en taille M : " + p.poidsM + ".",
        "Transmission : " + p.transmission + ".",
        "Freinage : " + p.freins + ".",
        "Pneus : " + p.pneus + ". Largeur maximale : " + p.pneusMax + ".",
        "Fourche : " + p.fourche + ".",
        "Hauteurs indiquées : " + hauteurs.join(" ; ") + "."
      ];
      r.conseils = [
        p.charge + ".",
        "Entre deux tailles, le guide du fichier conseille la plus petite : la position est plus confortable et plus maniable sur les chemins gravel.",
        p.entretien
      ];
      r.glossaire = [
        { terme: "Mono plateau", definition: "Un seul plateau à l'avant : pas de dérailleur avant à commander." },
        { terme: "Tubeless ready", definition: "Pneu prévu pour rouler sans chambre à air, avec un liquide d'étanchéité." }
      ];
    } else {
      r.points = [
        "Cadre : " + p.composition + " ; poids du cadre en taille M : " + p.cadrePoidsM + ".",
        "Poids du vélo en taille M : " + p.poidsM + ".",
        "Pneus : " + p.pneus + ". Largeur maximale : " + p.pneusMax + ".",
        "Freins : " + p.freins + ".",
        "Transmission : " + p.transmission + ".",
        "Fourche : " + p.fourche + ".",
        "Garantie : " + p.garantie,
        "Tailles : " + p.tailles.map((t) => t.label + " (" + (t.poids ? t.poids + " kg" : "poids non renseigné") + ", " + (t.hauteur ? t.hauteur[0] + " à " + t.hauteur[1] + " cm" : "hauteur non renseignée") + ")").join(" ; ") + "."
      ].concat(p.tests.split("\n").map((ligne) => ligne.replace(/\s+/g, " ").trim()).filter(Boolean));
      r.conseils = [p.charge + ".", p.entretien];
    }
    return r;
  }

  function resumeChaussettes(p, profil) {
    const compo = L.compositionFr(p.composition);
    const groupes = p.tailles.map((t) => t.label).join(", ");
    const aucuneDisponible = p.tailles.every((t) => !t.dispo);
    const r = { accroche: p.accroche, points: [], conseils: [], glossaire: [] };
    if (profil === "debutant") {
      r.points = [
        "Une chaussette de sport haute. Couleurs indiquées dans le fichier : " + p.couleur + ".",
        "Surtout du coton : " + compo + ".",
        p.renforts[0],
        "Des boucles de fil plus épaisses, appelées bouclette, sont placées sous le talon, sous les orteils et sous la plante des pieds.",
        "Vendues en " + p.lot + " à " + L.euros(p.prix) + "."
      ];
      r.conseils = [
        p.entretien,
        "Groupes de pointure indiqués : " + groupes + ". Le fichier ne donne pas de correspondance en centimètres."
      ];
      r.glossaire = [
        { terme: "Coton", definition: "Fibre naturelle, douce et absorbante." },
        { terme: "Élasthanne", definition: "Fibre élastique qui permet à la chaussette de s'étirer et de bien épouser le pied." },
        { terme: "Polyamide et polyester", definition: "Fibres synthétiques, utilisées pour la résistance du tissu." },
        { terme: "Bouclette", definition: "Tissu bouclé, plus épais, qui ajoute de la matière aux zones de frottement." }
      ];
    } else if (profil === "intermediaire") {
      r.points = [
        "Composition : " + compo + ".",
        "Renforts : " + p.renforts.join(" "),
        "Bouclette : " + p.bouclette,
        "Poids par groupe de pointure : " + p.tailles.map((t) => t.label + " : " + L.decimalFr(t.poids) + " kg").join(" ; ") + "."
      ];
      r.conseils = [
        p.entretien,
        aucuneDisponible
          ? "Aucune taille n'est marquée disponible dans le fichier."
          : "Tailles disponibles : " + p.tailles.filter((t) => t.dispo).map((t) => t.label).join(", ") + "."
      ];
      r.glossaire = [
        { terme: "Bouclette", definition: "Tissu bouclé, plus épais, qui ajoute de la matière aux zones de frottement." }
      ];
    } else {
      r.points = [
        "Composition : " + compo + ".",
        "Renforts : " + p.renforts.join(" "),
        "Bouclette : " + p.bouclette,
        "Poids : " + p.poids + " ; par groupe de pointure : " + p.tailles.map((t) => t.label + " " + L.decimalFr(t.poids) + " kg, " + (t.dispo ? "disponible" : "non disponible")).join(" ; ") + ".",
        "Empreinte carbone, en kg de CO₂e (valeurs arrondies) : total " + L.decimalFr(p.co2.total) + ", utilisation " + L.decimalFr(p.co2.utilisation) + ", transport " + L.decimalFr(p.co2.transport) + ", fin de vie " + L.decimalFr(p.co2.finDeVie) + ", production " + L.decimalFr(p.co2.production) + "."
      ];
      r.conseils = [p.entretien];
    }
    return r;
  }

  L.resumePredefini = (id, produit, profil) => {
    const fabrique = { gravel: resumeGravel, chaussettes: resumeChaussettes }[id];
    if (!fabrique) throw new Error("produit inconnu : " + id);
    return fabrique(produit, profil);
  };

  // ----- Validation d'une réponse de l'IA avant affichage -----
  function texteCourt(valeur, max) {
    return typeof valeur === "string" ? valeur.replace(/\s+/g, " ").trim().slice(0, max) : "";
  }
  function listeTextes(valeur, maxElements, maxCaracteres) {
    return (Array.isArray(valeur) ? valeur : [])
      .slice(0, maxElements)
      .map((t) => texteCourt(t, maxCaracteres))
      .filter(Boolean);
  }
  L.validerResume = (brut, produit) => {
    if (!brut || typeof brut !== "object" || Array.isArray(brut)) {
      return { ok: false, raison: "réponse sans structure exploitable" };
    }
    const resume = {
      accroche: texteCourt(brut.accroche, 400),
      points: listeTextes(brut.points, 6, 320),
      conseils: listeTextes(brut.conseils, 4, 320),
      glossaire: (Array.isArray(brut.glossaire) ? brut.glossaire : [])
        .slice(0, 6)
        .map((g) => ({ terme: texteCourt(g && g.terme, 80), definition: texteCourt(g && g.definition, 320) }))
        .filter((g) => g.terme && g.definition)
    };
    if (!resume.accroche || resume.points.length === 0) {
      return { ok: false, raison: "réponse incomplète" };
    }
    const ensemble = L.chiffresDuFichier(produit);
    const morceaux = [resume.accroche]
      .concat(resume.points, resume.conseils, resume.glossaire.map((g) => g.terme + " " + g.definition));
    const inconnus = [];
    morceaux.forEach((t) => L.chiffresInconnus(t, ensemble).forEach((n) => { if (!inconnus.includes(n)) inconnus.push(n); }));
    if (inconnus.length) {
      return { ok: false, raison: "chiffres absents du fichier : " + inconnus.slice(0, 5).join(", "), inconnus };
    }
    return { ok: true, resume };
  };

  // ----- Recommandation, écosystème -----
  L.recommander = (produits, idPratique, profil) => {
    const produit = Object.prototype.hasOwnProperty.call(produits, idPratique) ? produits[idPratique] : null;
    if (!produit) return null;
    let alerte = "";
    if (profil === "debutant" && produit.niveau.toLowerCase() !== "débutant") {
      alerte = "Ce produit est indiqué pour le niveau « " + produit.niveau + " » dans le fichier. La fiche reste affichée.";
    }
    return { id: idPratique, profil, alerte };
  };
  L.sportsDuCatalogue = (produits) => {
    const sports = new Set();
    Object.values(produits).forEach((p) => p.sports.forEach((s) => sports.add(s)));
    return [...sports].sort((a, b) => a.localeCompare(b, "fr"));
  };
  L.accessoires = (id, p) => {
    if (id !== "gravel") {
      return [{ titre: "Lessive pour lavage délicat", raison: "Suggestion générale, d'après l'entretien indiqué : « " + p.entretien + " »" }];
    }
    const liste = [];
    if (/tubeless/i.test(p.pneus)) {
      liste.push({ titre: "Liquide d'étanchéité tubeless", raison: "Les pneus sont indiqués « tubeless ready » dans le fichier." });
    }
    liste.push({ titre: "Kit de réparation et pompe", raison: "Suggestion générale pour les pratiques du fichier (" + p.sports.join(", ") + "). Elle ne vient pas du fichier." });
    if (/lubrifi/i.test(p.entretien)) {
      liste.push({ titre: "Lubrifiant pour chaîne et transmission", raison: "Le fichier demande de lubrifier la transmission après le lavage." });
    }
    if (p.stickers) {
      liste.push({ titre: "Stickers, référence " + p.stickers, raison: "Référence citée dans le fichier, sans description." });
    }
    return liste;
  };
  L.reparabilite = (p) => [
    { libelle: "Pièces détachées", valeur: p.pieces ? "indiquées comme disponibles dans le fichier" : "non renseignées dans le fichier" },
    { libelle: "Notice", valeur: p.notice === true ? "indiquée comme disponible dans le fichier" : "non renseignée dans le fichier" },
    { libelle: "Garantie", valeur: p.garantie ? p.garantie : "non renseignée dans le fichier" },
    { libelle: "Seconde vie (reprise, réemploi)", valeur: "non renseignée dans le fichier" }
  ];

  return L;
})(typeof module !== "undefined" && module.exports ? module.exports : (window.Logique = {}));
