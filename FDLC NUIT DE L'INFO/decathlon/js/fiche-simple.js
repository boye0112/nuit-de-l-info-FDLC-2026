/* Fiche « essentielle » (chaussettes) : lots, pointures, composition en anneau, schéma des renforts.
   La mise en page est souple (angles arrondis), contrairement à la fiche technique. */
(function (racine) {
  "use strict";
  const F = racine;
  const L = window.Logique;
  const R = window.Rendu;
  const COULEURS = ["#3643ba", "#9aa3e6", "#161a33", "#d6dae8", "#0e7044"];

  // Schéma indicatif (viewBox 260 × 300) : contour et deux zones cliquables.
  const CONTOUR = "M80 20 H180 V182 C180 214 214 226 228 246 C240 264 232 282 214 284 C190 288 150 282 128 280 " +
    "C108 278 92 270 90 252 C88 236 80 226 80 204 Z";
  const ZONE_TALON = "M80 204 C80 226 88 236 90 252 C92 270 108 278 128 280 V200 H80 Z";
  const ZONE_PLANTE = "M128 200 V280 C150 282 190 288 214 284 C232 282 240 264 228 246 C214 226 180 214 180 182 V200 Z";

  // Chaque zone reprend le texte du fichier qui la décrit, sans ajout : le talon (renforts[0]) et
  // la plante et les orteils (bouclette). Les autres indications du fichier restent hors zone.
  const zonesDe = (p) => [
    { id: "talon", nom: "Talon", forme: ZONE_TALON, texte: p.renforts[0] },
    { id: "plante", nom: "Plante et orteils", forme: ZONE_PLANTE, texte: p.bouclette }
  ];

  const pourcent = (n) => L.nombreFr(n, Number.isInteger(n) ? 0 : 1);

  const texteLots = (p, n) => {
    const total = L.totalLots(p, n);
    return (n === 1 ? "1 lot" : L.nombreFr(n) + " lots") + " : " + total.paires + " paires, " + L.euros(total.prix);
  };

  // Anneau de composition : chaque matière occupe la part indiquée dans le fichier.
  const anneauStyle = (morceaux) => {
    let depart = 0;
    const etapes = morceaux.map((m, i) => {
      const fin = depart + m.pourcentage;
      const etape = COULEURS[i % COULEURS.length] + " " + depart + "% " + fin + "%";
      depart = fin;
      return etape;
    });
    return "background: conic-gradient(" + etapes.join(", ") + ")";
  };

  const blocLot = (p) => R.bloc("lot", "Nombre de lots",
    '<p class="bloc-texte">Le fichier vend ces chaussettes en ' + R.echapper(p.lot) + ". Le calcul ne tient pas compte d'une remise.</p>" +
    '<div class="lots" role="group" aria-labelledby="titre-lot">' +
    '<button type="button" data-lots="-1" aria-label="Retirer un lot">−</button>' +
    '<output id="sortie-lots" aria-live="polite">' + texteLots(p, 1) + "</output>" +
    '<button type="button" data-lots="1" aria-label="Ajouter un lot">+</button></div>');

  const blocTailles = (p) => {
    const items = p.tailles.map((t) =>
      '<li data-dispo="' + (t.dispo ? "oui" : "non") + '"><strong>' + R.echapper(t.label) + "</strong>" +
      "<span>Poids indiqué : " + R.echapper(L.decimalFr(t.poids)) + " kg</span>" +
      "<span>" + (t.dispo ? "Disponible dans le fichier" : "Indisponible dans le fichier") + "</span></li>").join("");
    return R.bloc("tailles", "Pointures",
      '<ul class="tailles-simple">' + items + "</ul>" +
      '<div class="pointure-ligne"><label>Votre pointure' +
      '<input type="number" id="pointure" min="20" max="52" step="0.5" inputmode="decimal"></label>' +
      '<p class="precision" id="resultat-pointure" aria-live="polite"></p></div>' +
      '<p class="precision">Le fichier donne des groupes de pointures, sans correspondance en centimètres.</p>');
  };

  const blocComposition = (p) => {
    const morceaux = L.composition(p.composition);
    const phrase = morceaux.map((m) => pourcent(m.pourcentage) + " % " + m.matiere.toLowerCase()).join(", ");
    const legende = morceaux.map((m, i) =>
      '<li><i style="background:' + COULEURS[i % COULEURS.length] + '" aria-hidden="true"></i><span><b>' +
      R.echapper(pourcent(m.pourcentage)) + " %</b> " + R.echapper(m.matiere.toLowerCase()) + "</span></li>").join("");
    return R.bloc("composition", "Composition",
      '<div class="composition-simple"><div class="anneau" style="' + anneauStyle(morceaux) +
      '" role="img" aria-label="' + R.echapper(phrase) + '">' +
      '<div class="anneau-centre"><strong>' + morceaux.length + "</strong>matières</div></div>" +
      '<div><ul class="legende-anneau">' + legende + "</ul>" +
      '<p class="precision">Composition indiquée dans le fichier : ' + R.echapper(phrase) + ".</p></div></div>");
  };

  const blocConfort = (p) => {
    const zones = zonesDe(p);
    const boutons = zones.map((z) =>
      '<button type="button" data-zone="' + z.id + '" aria-pressed="false">' + R.echapper(z.nom) + "</button>").join("");
    const formes = zones.map((z) =>
      '<path class="zone" data-zone="' + z.id + '" d="' + z.forme + '"></path>').join("");
    return R.bloc("confort", "Renforts et zones",
      '<div class="schema-zones"><svg viewBox="0 0 260 300" role="img" aria-labelledby="titre-schema">' +
      '<title id="titre-schema">Schéma indicatif d\'une chaussette de sport</title>' +
      '<path class="contour" d="' + CONTOUR + '"></path>' + formes + "</svg>" +
      '<div><div class="zones-boutons" role="group" aria-label="Zones de la chaussette">' + boutons + "</div>" +
      '<p class="zone-texte" id="zone-texte" aria-live="polite">Choisissez une zone pour lire ce que le fichier en dit.</p></div></div>' +
      '<p class="precision">Schéma indicatif : il ne représente pas la forme exacte du produit.</p>' +
      '<p class="bloc-texte"><strong>Autres indications du fichier, sans zone précisée :</strong></p>' +
      '<ul>' + p.renforts.slice(1).map((t) => "<li>" + R.echapper(t) + "</li>").join("") + "</ul>");
  };

  F.rendre = (ctx) => {
    const { id, produit: p, profil } = ctx;
    return '<article class="gabarit-simple" aria-labelledby="titre-produit">' +
      R.fil(p.nom) +
      '<header class="entete-simple">' +
      '<figure class="photo-simple"><img src="assets/photos/chaussettes.jpg" width="392" height="446" ' +
      'alt="Chaussettes de sport hautes noires, photo d’illustration"></figure>' +
      '<div class="texte-simple">' +
      '<p class="note-ligne">Marque : ' + R.echapper(p.marque) + ". Niveau indiqué dans le fichier : " + R.echapper(p.niveau) + ".</p>" +
      '<h1 id="titre-produit">' + R.echapper(p.nom) + "</h1>" +
      '<p class="accroche-court">Vendues en ' + R.echapper(p.lot) + ".</p>" +
      '<p class="prix-simple"><span class="prix-grand">' + L.euros(p.prix) + "</span>" +
      '<span class="prix-detail">soit ' + L.euros(p.prix / L.pairesParLot(p)) + " la paire</span></p>" +
      '<p class="precision">Prototype : aucun achat n\'est possible sur cette page.</p>' +
      '<div class="actions-fiche"><a class="bouton-secondaire" href="#bloc-tailles">Voir les pointures</a></div>' +
      "</div></header>" +
      R.barreProfil(profil) +
      R.resume(ctx.resume, ctx.source) +
      blocLot(p) + blocTailles(p) + blocComposition(p) + blocConfort(p) +
      R.bloc("entretien", "Entretien", '<p class="bloc-texte">' + R.echapper(p.entretien) + "</p>") +
      R.bloc("sports", "Pratiques", R.pratiques(p) +
        '<p class="precision">Les conseils par pratique ne viennent pas du fichier : ce sont des conseils généraux.</p>') +
      R.bloc("accessoires", "Accessoires utiles", R.accessoires(id, p) +
        '<p class="precision">Accessoires cités par le fichier ou déduits de ses informations, sans prix ni référence.</p>',
      { optionnel: true }) +
      R.bloc("reparation", "Réparation et seconde vie", R.reparation(p), { optionnel: true }) +
      R.bloc("avis", "Avis", R.avis(p, ctx.moyenne), { optionnel: true }) +
      R.bloc("carbone", "Empreinte carbone", R.carbone(p), { optionnel: true }) +
      (p.tests ? R.bloc("tests", "Tests", '<p class="bloc-texte">' + R.echapper(p.tests) + "</p>" + R.noteTronque(p.tests),
        { optionnel: true, profil: "expert" }) : "") +
      R.bloc("fiche", "Toutes les données du fichier", R.ficheComplete(p), { optionnel: true, profil: "expert" }) +
      "</article>";
  };

  // Interactions : nombre de lots, pointure, zones du schéma.
  F.brancher = (ecran, ctx) => {
    const p = ctx.produit;

    let lots = 1;
    const sortie = ecran.querySelector("#sortie-lots");
    ecran.querySelectorAll("[data-lots]").forEach((bouton) => {
      bouton.addEventListener("click", () => {
        lots = Math.min(10, Math.max(1, lots + Number(bouton.dataset.lots)));
        sortie.textContent = texteLots(p, lots);
      });
    });

    const pointure = ecran.querySelector("#pointure");
    const resultatPointure = ecran.querySelector("#resultat-pointure");
    pointure.addEventListener("input", () => {
      if (!pointure.value.trim()) {
        resultatPointure.textContent = "";
        return;
      }
      const valeur = L.lireNombre(pointure.value);
      const groupe = Number.isFinite(valeur) ? L.groupePointure(p, valeur) : null;
      resultatPointure.textContent = groupe
        ? "Groupe " + groupe.label + " : " + (groupe.dispo ? "disponible dans le fichier." : "indisponible dans le fichier.")
        : "Aucun groupe du fichier ne contient cette pointure.";
    });

    // Une seule zone à la fois ; un second clic sur la zone active la retire.
    const zones = zonesDe(p);
    const texteZone = ecran.querySelector("#zone-texte");
    const choisirZone = (id) => {
      const active = ecran.querySelector('.zones-boutons [data-zone="' + id + '"]').getAttribute("aria-pressed") === "true";
      const cible = active ? null : id;
      ecran.querySelectorAll(".zones-boutons [data-zone]").forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.zone === cible)));
      ecran.querySelectorAll(".schema-zones .zone").forEach((forme) =>
        forme.classList.toggle("active", forme.dataset.zone === cible));
      const zone = zones.find((z) => z.id === cible);
      texteZone.textContent = zone
        ? zone.nom + " : " + zone.texte
        : "Choisissez une zone pour lire ce que le fichier en dit.";
    };
    ecran.querySelectorAll(".zones-boutons [data-zone]").forEach((bouton) =>
      bouton.addEventListener("click", () => choisirZone(bouton.dataset.zone)));
    ecran.querySelector(".schema-zones svg").addEventListener("click", (e) => {
      const forme = e.target.closest("[data-zone]");
      if (forme) choisirZone(forme.dataset.zone);
    });
  };

  return F;
})(window.FicheSimple = {});
