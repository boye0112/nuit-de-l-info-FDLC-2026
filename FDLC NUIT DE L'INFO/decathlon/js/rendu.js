/* Briques communes aux deux gabarits de fiche : texte échappé, blocs, tableaux, résumé, avis, carbone.
   Chaque fonction renvoie du HTML. Tout texte venant du fichier passe par R.echapper. */
(function (racine) {
  "use strict";
  const R = racine;
  const L = window.Logique;
  const NON_RENSEIGNE = "non renseigné dans le fichier";

  R.echapper = (texte) =>
    String(texte === undefined || texte === null ? "" : texte).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  R.absent = (v) => v === null || v === undefined || v === "";

  // Bloc de fiche : une section titrée. « profil » la réserve à un niveau de lecture ;
  // « optionnel » la masque en lecture épurée.
  R.bloc = (id, titre, contenu, options = {}) => {
    const classes = options.optionnel ? "bloc optionnel" : "bloc";
    const profil = options.profil ? ' data-profil="' + options.profil + '"' : "";
    return '<section class="' + classes + '" id="bloc-' + id + '"' + profil + ' aria-labelledby="titre-' + id + '">' +
      '<h2 class="bloc-titre" id="titre-' + id + '">' + titre + "</h2>" + contenu + "</section>";
  };

  R.fil = (libelle) =>
    '<nav class="fil" aria-label="Chemin de navigation"><ol><li><a href="#/">Produits</a></li>' +
    '<li aria-current="page">' + R.echapper(libelle) + "</li></ol></nav>";

  // Niveau de lecture (radiogroupe), statut de l'IA, écoute vocale et lien vers cette version.
  R.barreProfil = (profil) => {
    const boutons = L.PROFILS.map((p) => {
      const actif = p === profil;
      return '<button type="button" role="radio" data-profil-choix="' + p + '" aria-checked="' + actif +
        '" tabindex="' + (actif ? 0 : -1) + '">' + L.LIBELLES_PROFIL[p] + "</button>";
    }).join("");
    return '<div class="profil-barre"><h2 id="titre-profil">Niveau de lecture</h2>' +
      '<div class="segments" role="radiogroup" aria-labelledby="titre-profil">' + boutons + "</div>" +
      '<p class="statut" id="statut" role="status" data-etat="attente"></p>' +
      '<div class="actions-fiche"><button type="button" class="bouton-secondaire" id="ecouter" aria-pressed="false">' +
      "Écouter la fiche</button></div>" +
      '<div class="lien-version"><label for="lien-version">Lien vers cette version de la fiche' +
      '<input type="text" id="lien-version" readonly></label>' +
      '<button type="button" class="bouton-secondaire" id="copier-lien">Copier le lien</button></div></div>';
  };

  // Résumé affiché : texte de référence (construit à partir du fichier) ou texte reformulé par l'IA et vérifié.
  R.resume = (resume, source) => {
    const origine = source === "ia"
      ? '<p class="origine" data-source="ia"><strong>Texte reformulé par l\'IA</strong>, vérifié : chaque chiffre figure dans la fiche.</p>'
      : '<p class="origine" data-source="predefini"><strong>Texte de référence</strong>, construit à partir du fichier, sans IA.</p>';
    const liste = (items) => items.map((t) => "<li>" + R.echapper(t) + "</li>").join("");
    const conseils = resume.conseils.length ? "<h3>Conseils</h3><ul>" + liste(resume.conseils) + "</ul>" : "";
    const glossaire = resume.glossaire.length
      ? '<h3>Vocabulaire</h3><dl class="glossaire">' +
        resume.glossaire.map((g) => "<dt>" + R.echapper(g.terme) + "</dt><dd>" + R.echapper(g.definition) + "</dd>").join("") +
        "</dl>"
      : "";
    return '<div class="resume" id="resume"><p class="accroche">' + R.echapper(resume.accroche) + "</p>" + origine +
      "<h3>À retenir</h3><ul>" + liste(resume.points) + "</ul>" + conseils + glossaire + "</div>";
  };

  const carte = (libelle, valeur) =>
    "<div><dt>" + R.echapper(libelle) + "</dt><dd>" + R.echapper(valeur) + "</dd></div>";

  // Avis : note corrigée, note du fichier, nombre d'avis. Pas de texte d'avis dans le fichier.
  R.avis = (p, moyenne) => {
    const corrigee = L.noteCorrigee(p.avis, moyenne);
    return '<dl class="carbone">' +
      carte("Note corrigée", L.decimalFr(corrigee.toFixed(2)) + " / 5") +
      carte("Note du fichier", L.decimalFr(p.avis.notation.toFixed(2)) + " / 5") +
      carte("Nombre d'avis", L.nombreFr(p.avis.count)) + "</dl>" +
      '<p class="precision">' + L.confiance(p.avis.count).libelle + ". La note corrigée rapproche une note fondée sur peu d'avis " +
      "de la moyenne du catalogue, " + L.decimalFr(moyenne.toFixed(2)) + " / 5. Le fichier ne contient pas de texte d'avis : " +
      "le tri porte sur la note et le nombre d'avis.</p>";
  };

  R.carbone = (p) => {
    if (!p.co2) return '<p class="precision">Aucune donnée d\'empreinte carbone dans le fichier.</p>';
    const c = p.co2;
    const cartes = [["Total", c.total], ["Utilisation", c.utilisation], ["Transport", c.transport],
      ["Fin de vie", c.finDeVie], ["Production", c.production]];
    return '<dl class="carbone">' + cartes.map(([l, v]) => carte(l, L.decimalFr(v))).join("") + "</dl>" +
      '<p class="precision">Valeurs du fichier, en kg de CO₂e, arrondies à trois décimales.</p>';
  };

  R.reparation = (p) =>
    '<dl class="reparation">' + L.reparabilite(p).map((l) =>
      "<div><dt>" + R.echapper(l.libelle) + "</dt><dd>" + R.echapper(l.valeur) + "</dd></div>").join("") + "</dl>";

  R.accessoires = (id, p) =>
    '<ul class="accessoires">' + L.accessoires(id, p).map((a) =>
      "<li><b>" + R.echapper(a.titre) + "</b><span>" + R.echapper(a.raison) + "</span></li>").join("") + "</ul>";

  // Pratiques du fichier, avec un conseil général (qui ne vient pas du fichier).
  R.pratiques = (p) =>
    '<ul class="pratiques">' + p.sports.map((s) => {
      const titre = s.charAt(0).toUpperCase() + s.slice(1);
      const conseil = L.CONSEILS_PRATIQUE[s];
      return "<li><b>" + R.echapper(titre) + "</b>" +
        (conseil ? '<span class="conseil-general">' + R.echapper(conseil) + "</span>" : "") + "</li>";
    }).join("") + "</ul>";

  // Lignes « libellé / valeur » ; une valeur absente est signalée comme telle.
  R.specs = (lignes) =>
    '<div class="table-defile"><table class="specs"><tbody>' + lignes.map((l) =>
      '<tr><th scope="row">' + R.echapper(l.libelle) + "</th>" +
      (R.absent(l.valeur) ? '<td class="non-renseigne">' + NON_RENSEIGNE + "</td>" : "<td>" + R.echapper(l.valeur) + "</td>") +
      "</tr>").join("") + "</tbody></table></div>";

  R.noteTronque = (texte) =>
    String(texte || "").trim().endsWith("…") ? '<p class="precision">Texte tronqué dans le fichier source.</p>' : "";

  const LIBELLES = {
    nom: "Nom", marque: "Marque", nature: "Nature", niveau: "Niveau indiqué", prix: "Prix", prixAvant: "Prix avant réduction",
    lot: "Lot", couleur: "Couleur", composition: "Composition", poids: "Poids", poidsM: "Poids (taille M)",
    cadrePoidsM: "Poids du cadre (taille M)", pneus: "Pneus", pneusMax: "Largeur maximale des pneus", freins: "Freins",
    transmission: "Transmission", fourche: "Fourche", charge: "Charge", garantie: "Garantie", entretien: "Entretien",
    renforts: "Renforts", bouclette: "Bouclette", sports: "Pratiques", stickers: "Référence des stickers",
    co2: "Empreinte carbone", tests: "Tests", gamme: "Présentation de la gamme", taille_guide: "Conseil de taille du guide"
  };

  const valeurBrute = (cle, v) => {
    if (R.absent(v)) return null;
    if (cle === "prix" || cle === "prixAvant") return L.euros(v);
    if (Array.isArray(v)) return v.join(cle === "sports" ? ", " : " ; ");
    if (typeof v === "object") return Object.keys(v).map((k) => k + " : " + L.decimalFr(v[k])).join(" ; ");
    return String(v).replace(/\s*\n+\s*/g, " ; ");
  };

  // Toutes les données du fichier, pour le niveau expert.
  R.ficheComplete = (p) => {
    const lignes = Object.keys(LIBELLES).filter((c) => c in p).map((c) => ({ libelle: LIBELLES[c], valeur: valeurBrute(c, p[c]) }));
    return '<div class="fiche-complete">' + R.specs(lignes) +
      '<p class="precision">Les textes qui se terminent par … sont tronqués dans le fichier source.</p></div>';
  };

  return R;
})(window.Rendu = {});
