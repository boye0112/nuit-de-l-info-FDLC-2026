/* Fiche « technique » (vélo gravel) : bandeau de marque, règle des tailles, préparation de la sortie,
   échelles pour les pneus et la charge, tableaux. Mise en page carrée et quadrillée. */
(function (racine) {
  "use strict";
  const T = racine;
  const L = window.Logique;
  const R = window.Rendu;

  const SOMMAIRE = [
    { id: "geometrie", libelle: "Taille" },
    { id: "options", libelle: "Préparer la sortie" },
    { id: "controles", libelle: "Pneus et charge" },
    { id: "composants", libelle: "Composants" },
    { id: "tests", libelle: "Tests" },
    { id: "atelier", libelle: "Atelier et entretien" },
    { id: "accessoires", libelle: "Accessoires", optionnel: true },
    { id: "pratiques", libelle: "Pratiques" },
    { id: "avis", libelle: "Avis", optionnel: true },
    { id: "carbone", libelle: "Empreinte carbone", optionnel: true },
    { id: "fiche", libelle: "Toutes les données", optionnel: true, profil: "expert" }
  ];

  const sommaire = () =>
    '<nav class="sommaire" aria-labelledby="titre-sommaire"><h2 id="titre-sommaire">Sur cette page</h2><ol>' +
    SOMMAIRE.map((s) => {
      const classe = s.optionnel ? ' class="optionnel"' : "";
      const profil = s.profil ? ' data-profil="' + s.profil + '"' : "";
      return "<li" + classe + profil + '><a href="#bloc-' + s.id + '">' + s.libelle + "</a></li>";
    }).join("") + "</ol></nav>";

  // Règle des tailles : chaque segment a la largeur de sa plage de hauteur (flex-grow).
  const blocGeometrie = (p) => {
    const plage = L.plageHauteurs(p);
    const segments = p.tailles.filter((t) => Array.isArray(t.hauteur)).map((t) =>
      '<span class="regle-segment" style="flex-grow:' + (t.hauteur[1] - t.hauteur[0]) + '">' +
      R.echapper(t.label) + "</span>").join("");
    const lignes = p.tailles.map((t) => ({
      libelle: "Taille " + t.label,
      valeur: (t.hauteur ? "de " + t.hauteur[0] + " à " + t.hauteur[1] + " cm" : "hauteur non renseignée dans le fichier") +
        ". Poids : " + (t.poids ? t.poids + " kg" : "non renseigné dans le fichier") + ". " +
        (t.dispo ? "Disponible." : "Indisponible.")
    }));
    return R.bloc("geometrie", "Taille du vélo",
      '<p class="bloc-texte">Glissez le curseur à votre taille : la fiche indique la taille du fichier qui vous correspond.</p>' +
      '<div class="hauteur-ligne"><label for="hauteur">Votre taille</label>' +
      '<output id="sortie-hauteur" for="hauteur">175 cm</output>' +
      '<input type="range" id="hauteur" min="150" max="205" step="1" value="175" style="grid-column:1 / -1"></div>' +
      '<div class="regle" aria-hidden="true">' +
      '<div class="regle-curseur" id="curseur-regle" style="left:50%"><span id="curseur-cm">175 cm</span></div>' +
      '<div class="regle-piste">' + segments + "</div>" +
      '<div class="regle-legende" style="justify-content:space-between"><span>' + plage.min + " cm</span><span>" +
      plage.max + " cm</span></div></div>" +
      '<p class="resultat-taille" id="resultat-taille" aria-live="polite"></p>' +
      '<p class="bloc-texte">Conseil de taille du fichier : ' + R.echapper(p.taille_guide) + "</p>" +
      R.noteTronque(p.taille_guide) + R.specs(lignes));
  };

  // Configurateur de démonstration : aucune de ces options n'est dans le fichier produit.
  const blocOptions = () =>
    R.bloc("options", "Préparer la sortie",
      '<p class="bloc-texte">Composez une sortie à vélo. Les choix obligatoires sont indiqués ; rien n\'est envoyé.</p>' +
      '<div class="options-velo">' +
      '<fieldset><legend>Casque (choix obligatoire)</legend>' +
      '<div class="pastilles" role="radiogroup" aria-label="Casque, choix obligatoire" aria-required="true">' +
      '<button type="button" role="radio" class="choix-carre" aria-checked="false" data-casque="oui">J\'ajoute un casque</button>' +
      '<button type="button" role="radio" class="choix-carre" aria-checked="false" data-casque="non">Pas de casque pour cette sortie</button>' +
      "</div></fieldset>" +
      '<fieldset><legend>Éclairage</legend><div class="ligne-son">' +
      '<button type="button" class="interrupteur-bouton" role="switch" aria-checked="false" id="lampe">Lampe</button>' +
      '<span class="precision" id="etat-lampe">éteinte</span></div></fieldset>' +
      '<fieldset><legend>Sonnette</legend><div class="ligne-son">' +
      '<button type="button" class="bouton-secondaire" id="sonnette">Faire sonner la sonnette</button></div></fieldset>' +
      '<fieldset><legend>Accessoire à l\'arrière</legend>' +
      '<div class="pastilles" role="radiogroup" aria-label="Accessoire à l\'arrière">' +
      '<button type="button" role="radio" class="choix-carre" aria-checked="true" data-arriere="aucun">Aucun</button>' +
      '<button type="button" role="radio" class="choix-carre" aria-checked="false" data-arriere="siege">Siège enfant</button>' +
      '<button type="button" role="radio" class="choix-carre" aria-checked="false" data-arriere="remorque">Remorque vélo</button>' +
      "</div>" +
      '<label class="option" id="groupe-enfant" hidden><input type="checkbox" id="enfant"> ' +
      "Un enfant est installé (obligatoire avec un siège ou une remorque)</label></fieldset>" +
      '<div class="actions-fiche"><button type="button" class="bouton" id="valider-config">Valider la configuration</button></div>' +
      '<p class="bilan-config" id="bilan-config" aria-live="polite"></p>' +
      '<div id="resultat-config" aria-live="polite"></div>' +
      "</div>" +
      '<p class="precision">Démonstration : le fichier produit ne décrit aucun de ces accessoires. Il ne donne ni prix, ' +
      "ni référence, ni compatibilité avec ce vélo.</p>");

  // Échelle : une plage (axe), la limite du fichier, la valeur choisie.
  const echelle = (id, min, max, limite, valeur, unite, libelleLimite) => {
    const position = (v) => (((v - min) / (max - min)) * 100).toFixed(2) + "%";
    return '<div class="echelle" aria-hidden="true">' +
      '<span class="echelle-limite-texte" style="left:' + position(limite) + '">' + R.echapper(libelleLimite) + "</span>" +
      '<div class="echelle-piste"></div>' +
      '<div class="echelle-zone" style="left:0;width:' + position(limite) + '"></div>' +
      '<div class="echelle-curseur" data-echelle="' + id + '" style="left:' + position(valeur) + '"></div>' +
      '<div class="echelle-bornes"><span>' + min + " " + unite + "</span><span>" + max + " " + unite + "</span></div></div>";
  };

  const blocControles = (p) => {
    const pneuDepart = L.lireNombre(p.pneus);
    const pneuLimite = L.lireNombre(p.pneusMax);
    const chargeLimite = L.lireNombre(p.charge);
    return R.bloc("controles", "Pneus et charge",
      '<div class="controle"><div class="hauteur-ligne"><label for="pneu-largeur">Largeur d\'un pneu</label>' +
      '<output id="sortie-pneu" for="pneu-largeur">' + pneuDepart + " mm</output>" +
      '<input type="range" id="pneu-largeur" min="30" max="60" step="1" value="' + pneuDepart +
      '" style="grid-column:1 / -1" aria-describedby="resultat-pneu"></div>' +
      echelle("pneu", 30, 60, pneuLimite, pneuDepart, "mm", "Limite : " + pneuLimite + " mm") +
      '<p class="resultat-controle" id="resultat-pneu" aria-live="polite"></p>' +
      '<p class="precision">Position de départ : le pneu indiqué dans le fichier (' + pneuDepart +
      " mm). L'échelle est une aide visuelle : seule la limite vient du fichier.</p></div>" +
      '<div class="controle"><div class="hauteur-ligne"><label for="charge-poids">Poids du cycliste et de son équipement</label>' +
      '<output id="sortie-charge" for="charge-poids">80 kg</output>' +
      '<input type="range" id="charge-poids" min="40" max="140" step="1" value="80" style="grid-column:1 / -1" ' +
      'aria-describedby="resultat-charge"></div>' +
      echelle("charge", 40, 140, chargeLimite, 80, "kg", "Limite : " + chargeLimite + " kg") +
      '<p class="resultat-controle" id="resultat-charge" aria-live="polite"></p>' +
      '<p class="precision">Ce que dit le fichier : ' + R.echapper(p.charge) + ".</p></div>");
  };

  const blocComposants = (p) => R.bloc("composants", "Composants", R.specs([
    { libelle: "Cadre", valeur: p.composition.replace(/^Cadre:\s*/, "") + ". Poids du cadre en taille M : " + p.cadrePoidsM + "." },
    { libelle: "Poids, taille M", valeur: p.poidsM },
    { libelle: "Fourche", valeur: p.fourche },
    { libelle: "Freins", valeur: p.freins },
    { libelle: "Transmission", valeur: p.transmission },
    { libelle: "Pneus", valeur: p.pneus },
    { libelle: "Largeur maximale des pneus", valeur: p.pneusMax },
    { libelle: "Charge", valeur: p.charge }
  ]));

  const blocTests = (p) => R.bloc("tests", "Tests",
    p.tests.split("\n").map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean)
      .map((l) => '<p class="bloc-texte">' + R.echapper(l) + "</p>").join("") + R.noteTronque(p.tests));

  const blocAtelier = (p) => R.bloc("atelier", "Atelier et entretien",
    '<p class="bloc-texte">' + R.echapper(p.entretien) + "</p>" + R.reparation(p));

  T.rendre = (ctx) => {
    const { id, produit: p, profil } = ctx;
    const cles = [
      ["Prix", L.euros(p.prix)],
      ["Prix avant réduction", p.prixAvant ? L.euros(p.prixAvant) : "non renseigné dans le fichier"],
      ["Poids, taille M", p.poidsM],
      ["Pneus jusqu'à", p.pneusMax]
    ];
    return '<article class="gabarit-technique" aria-labelledby="titre-produit">' +
      R.fil(p.nom) +
      '<div class="bandeau"><div>' +
      '<p class="texte-marque">' + R.echapper(p.marque) + " <span>" + R.echapper(p.nature) + "</span></p>" +
      '<h1 id="titre-produit">' + R.echapper(p.nom) + "</h1>" +
      '<p class="texte-marque">Couleur indiquée : ' + R.echapper(p.couleur) + "</p></div>" +
      '<figure class="photo-technique"><img src="assets/photos/gravel.jpg" width="640" height="640" alt="Vélo gravel Van Rysel, photo d’illustration">' +
      '<figcaption class="precision">Photo d’illustration : elle montre un coloris sombre, alors que le fichier indique « beige crème ».</figcaption></figure>' +
      '<dl class="cles">' + cles.map(([l, v]) => "<div><dt>" + R.echapper(l) + "</dt><dd>" + R.echapper(v) + "</dd></div>").join("") +
      "</dl></div>" +
      '<div class="corps-technique">' + sommaire() +
      '<div class="contenu-technique">' + R.barreProfil(profil) + R.resume(ctx.resume, ctx.source) +
      blocGeometrie(p) + blocOptions() + blocControles(p) + blocComposants(p) + blocTests(p) + blocAtelier(p) +
      R.bloc("accessoires", "Accessoires", R.accessoires(id, p) +
        '<p class="precision">Accessoires cités par le fichier ou déduits de ses informations, sans prix ni référence.</p>',
      { optionnel: true }) +
      R.bloc("pratiques", "Pratiques", R.pratiques(p) +
        '<p class="precision">Les conseils par pratique ne viennent pas du fichier : ce sont des conseils généraux.</p>') +
      R.bloc("avis", "Avis", R.avis(p, ctx.moyenne), { optionnel: true }) +
      R.bloc("carbone", "Empreinte carbone", R.carbone(p), { optionnel: true }) +
      R.bloc("fiche", "Toutes les données du fichier", R.ficheComplete(p), { optionnel: true, profil: "expert" }) +
      "</div></div></article>";
  };

  // Interactions : taille, préparation de la sortie, pneus et charge.
  T.brancher = (ecran, ctx) => {
    const p = ctx.produit;

    // Taille : le curseur place la règle et désigne la taille du fichier
    const plage = L.plageHauteurs(p);
    const hauteur = ecran.querySelector("#hauteur");
    const majTaille = () => {
      const cm = Number(hauteur.value);
      const position = Math.min(100, Math.max(0, ((cm - plage.min) / (plage.max - plage.min)) * 100));
      ecran.querySelector("#sortie-hauteur").textContent = cm + " cm";
      ecran.querySelector("#curseur-regle").style.left = position.toFixed(2) + "%";
      ecran.querySelector("#curseur-cm").textContent = cm + " cm";
      const correspondances = p.tailles.filter((t) => Array.isArray(t.hauteur) && cm >= t.hauteur[0] && cm <= t.hauteur[1]);
      const taille = L.tailleParHauteur(p, cm);
      ecran.querySelector("#resultat-taille").textContent = taille
        ? "Taille indiquée : " + taille.label + " (de " + taille.hauteur[0] + " à " + taille.hauteur[1] + " cm)." +
          (taille.poids ? " Poids : " + taille.poids + " kg." : "") +
          (correspondances.length > 1 ? " Entre deux tailles, le guide du fichier conseille la plus petite." : "")
        : "Aucune taille du fichier ne couvre " + cm + " cm.";
    };
    hauteur.addEventListener("input", majTaille);
    majTaille();

    // Préparation de la sortie : démonstration, choix obligatoires
    const etat = { casque: null, lampe: false, arriere: "aucun", enfant: false };
    const cocher = (boutons, cible) => boutons.forEach((b) => b.setAttribute("aria-checked", String(b === cible)));
    const casques = [...ecran.querySelectorAll("[data-casque]")];
    const arrieres = [...ecran.querySelectorAll("[data-arriere]")];
    const groupeEnfant = ecran.querySelector("#groupe-enfant");
    const enfant = ecran.querySelector("#enfant");
    const resultatConfig = ecran.querySelector("#resultat-config");
    const texteBilan = () => {
      const morceaux = [
        etat.casque === "oui" ? "casque ajouté" : etat.casque === "non" ? "sans casque" : "casque non choisi",
        etat.lampe ? "lampe allumée" : "lampe éteinte"
      ];
      if (etat.arriere === "siege") morceaux.push("siège enfant");
      if (etat.arriere === "remorque") morceaux.push("remorque vélo");
      return "Configuration : " + morceaux.join(", ") + ".";
    };
    const majBilan = () => {
      ecran.querySelector("#bilan-config").textContent = texteBilan();
    };
    casques.forEach((b) => b.addEventListener("click", () => {
      etat.casque = b.dataset.casque;
      cocher(casques, b);
      majBilan();
    }));
    arrieres.forEach((b) => b.addEventListener("click", () => {
      etat.arriere = b.dataset.arriere;
      cocher(arrieres, b);
      groupeEnfant.hidden = etat.arriere === "aucun";
      if (etat.arriere === "aucun") {
        etat.enfant = false;
        enfant.checked = false;
      }
      majBilan();
    }));
    enfant.addEventListener("change", () => {
      etat.enfant = enfant.checked;
    });
    const lampe = ecran.querySelector("#lampe");
    lampe.addEventListener("click", () => {
      etat.lampe = !etat.lampe;
      lampe.setAttribute("aria-checked", String(etat.lampe));
      ecran.querySelector("#etat-lampe").textContent = etat.lampe ? "allumée" : "éteinte";
      majBilan();
    });
    ecran.querySelector("#sonnette").addEventListener("click", sonner);
    ecran.querySelector("#valider-config").addEventListener("click", () => {
      const manques = [];
      if (etat.casque === null) manques.push("choisir un casque");
      if (etat.arriere !== "aucun" && !etat.enfant) manques.push("indiquer qu'un enfant est installé");
      if (manques.length) {
        resultatConfig.innerHTML = '<p class="message message-erreur" role="alert">Pour valider : ' + manques.join(" et ") + ".</p>";
        return;
      }
      const compatibilite = etat.arriere === "aucun"
        ? ""
        : " Le fichier ne dit pas si cet accessoire est compatible avec ce vélo.";
      resultatConfig.innerHTML = '<p class="message message-confirmation">' + texteBilan() +
        " Démonstration : rien n'est envoyé ni enregistré." + compatibilite + "</p>";
    });
    majBilan();

    // Pneus et charge : échelles avec la limite du fichier
    const limitePneu = L.lireNombre(p.pneusMax);
    const limiteCharge = L.lireNombre(p.charge);
    const echelleControle = (cle, champ, sortie, resultat, min, max, unite, verdict) => {
      const curseur = ecran.querySelector('[data-echelle="' + cle + '"]');
      const majControle = () => {
        const valeur = Number(champ.value);
        sortie.textContent = valeur + " " + unite;
        curseur.style.left = (((valeur - min) / (max - min)) * 100).toFixed(2) + "%";
        resultat.textContent = verdict(valeur);
      };
      champ.addEventListener("input", majControle);
      majControle();
    };
    echelleControle("pneu", ecran.querySelector("#pneu-largeur"), ecran.querySelector("#sortie-pneu"),
      ecran.querySelector("#resultat-pneu"), 30, 60, "mm", (v) => v <= limitePneu
        ? v + " mm : dans la largeur maximale indiquée dans le fichier (" + limitePneu + " mm)."
        : v + " mm : au-delà de la largeur maximale indiquée dans le fichier (" + limitePneu + " mm).");
    echelleControle("charge", ecran.querySelector("#charge-poids"), ecran.querySelector("#sortie-charge"),
      ecran.querySelector("#resultat-charge"), 40, 140, "kg", (v) => v <= limiteCharge
        ? v + " kg : sous la limite indiquée dans le fichier (" + limiteCharge + " kg)."
        : v + " kg : au-dessus de la limite indiquée dans le fichier (" + limiteCharge + " kg). Le fichier demande de ne pas la dépasser.");
  };

  // Sonnette : deux tintements synthétisés (aucun fichier audio).
  function sonner() {
    const Contexte = window.AudioContext || window.webkitAudioContext;
    if (!Contexte) return;
    const audio = new Contexte();
    const debut = audio.currentTime;
    [0, 0.22].forEach((retard) => {
      const oscillateur = audio.createOscillator();
      const gain = audio.createGain();
      oscillateur.type = "sine";
      oscillateur.frequency.value = 1760;
      gain.gain.setValueAtTime(0.0001, debut + retard);
      gain.gain.exponentialRampToValueAtTime(0.5, debut + retard + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, debut + retard + 0.6);
      oscillateur.connect(gain).connect(audio.destination);
      oscillateur.start(debut + retard);
      oscillateur.stop(debut + retard + 0.65);
    });
    window.setTimeout(() => audio.close(), 1500);
  }

  return T;
})(window.FicheTechnique = {});
