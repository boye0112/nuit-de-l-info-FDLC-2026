// ----- Capsule temporelle : un même objet raconte plusieurs futurs selon l'usage choisi -----
const TAG = {
  donnee: ["Donnée produit", "tag-donnee"],
  conseil: ["Conseil contextuel", "tag-conseil"],
  futur: ["Futur imaginé", "tag-futur"],
  manquant: ["Archive manquante", "tag-manquant"]
};
const USAGES = {
  chaussettes: [
    { id: "pluie", titre: "Marcher sous la pluie", ambiance: "Trottoir mouillé, lumière de fin d'après-midi", decor: ["#0f2a3d", "#2c5d7a"],
      futur: "En 2046, une chaussette de ce type pourrait être recyclée en fibres après usage. Idée du musée, non documentée dans le fichier produit." },
    { id: "chemins", titre: "Partir sur des chemins", ambiance: "Sentier forestier, racines et cailloux", decor: ["#2d3b1f", "#6b7d3a"],
      futur: "En 2046, les zones renforcées pourraient être réparées plutôt que jetées. Scénario imaginé par le musée, non documenté." },
    { id: "taille", titre: "Comprendre la taille", ambiance: "Comptoir de conseil, tableau des pointures", decor: ["#2a1f3d", "#7c5cbf"],
      futur: "En 2046, une étiquette lisible par téléphone donnerait la taille exacte. Scénario imaginé par le musée." },
    { id: "essai", titre: "Tester la chaussette", ambiance: "Banc d'essai : zones de frottement et pointure", decor: ["#1b1d3a", "#3a4fa3"],
      futur: "En 2046, un banc d'essai en magasin pourrait tester une chaussette sur un pied mécanique. Scénario imaginé par le musée." }
  ],
  gravel: [
    { id: "chemins", titre: "Partir sur des chemins", ambiance: "Piste de gravier et col venté", decor: ["#3b2a1a", "#c08a4a"],
      futur: "En 2046, des capteurs pourraient signaler l'usure des pneus. Scénario imaginé par le musée, non documenté." },
    { id: "technique", titre: "Comprendre un objet technique", ambiance: "Atelier, cotes et schémas", decor: ["#15243a", "#3f7bd1"],
      futur: "En 2046, certaines pièces d'usure pourraient être imprimées en 3D. Scénario imaginé, non documenté." },
    { id: "taille", titre: "Trouver sa taille", ambiance: "Cabine d'essayage avec règle", decor: ["#1f3a2e", "#4fb286"],
      futur: "En 2046, une photo suffirait peut-être à estimer sa taille. Scénario imaginé par le musée." },
    { id: "essai", titre: "Tester le vélo", ambiance: "Piste d'essai : pneu, charge et taille", decor: ["#1a2e33", "#2f8f8a"],
      futur: "En 2046, un parcours d'essai pourrait mesurer le vélo en conditions réelles. Scénario imaginé, non documenté." }
  ]
};
// Textes des zones du pied : tirés des phrases du fichier chaussettes.json (renforts et bouclette)
const ZONES_PIED = [
  ["talon", "Talon", "Le talon est renforcé, et le tissu y est plus épais (bouclette)."],
  ["pointe", "Pointe", "La pointe est renforcée, comme le talon."],
  ["orteils", "Orteils", "Le tissu est plus épais sous les orteils (bouclette)."],
  ["plante", "Plante", "Le tissu est plus épais sous la plante des pieds (bouclette)."]
];
const PROFILS = { debutant: "débutant", intermediaire: "intermédiaire", expert: "expert" };
let capsule = null;     // état de la capsule ouverte

const elt = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt !== undefined) e.textContent = txt;
  return e;
};
const pourDisplay = n => String(n).replace(".", ",");
const euros = v => pourDisplay(v) + " €";

// Choix du groupe de taille selon la hauteur (le plus petit en cas d'égalité, comme le guide)
function tailleParHauteur(h) {
  for (const t of CAPSULES_PRODUITS.gravel.tailles) {
    if (t.hauteur && h >= t.hauteur[0] && h <= t.hauteur[1]) return t;
  }
  return null;
}
function groupePointure(p) {
  if (p >= 35 && p <= 38) return "35/38";
  if (p >= 39 && p <= 42) return "39/42";
  if (p >= 43 && p <= 46) return "43/46";
  return null;
}

// Blocs de contenu : chaque information porte sa provenance
function blocsPourBase(prod, usage, ctx) {
  const P = CAPSULES_PRODUITS;
  const u = usage;
  const pourquoi = "Mis en avant parce que vous avez choisi « " + u.titre + " » et le profil " + PROFILS[ctx.profil] + ".";
  const avis = {
    tag: "donnee", titre: "Avis", texte: "Note " + pourDisplay(P[prod].avis.notation) + "/5 pour " + P[prod].avis.count + " avis.",
    source: prod + ".json › reviews"
  };
  const triAvis = { tag: "manquant", titre: "Tri des avis", texte: "Impossible : le fichier ne contient que la note et le nombre d'avis, pas de textes à trier." };

  if (prod === "chaussettes") {
    const C = P.chaussettes;
    const tailles = C.tailles.map(t => t.label + " : " + (t.dispo ? "disponible" : "non disponible") + ", " + pourDisplay(t.poids) + " kg").join(" · ");
    if (u.id === "essai") return [
      { tag: "conseil", titre: "Touchez une zone du pied", widget: "zones", pourquoi },
      { tag: "conseil", titre: "Enfiler les chaussettes", widget: "enfiler" },
      { tag: "conseil", titre: "Essai de pointure", widget: "pointure", pourquoi },
      { tag: "manquant", titre: "Essai à l'eau", texte: "Aucune donnée d'imperméabilité dans le fichier : ce banc ne teste pas la pluie." },
      { tag: "donnee", titre: "Tests", texte: C.tests, simple: "Des tests en laboratoire et sur le terrain ont été faits.", source: "chaussettes.json › labTests" },
      { tag: "futur", titre: "En 2046", texte: u.futur }
    ];
    if (u.id === "pluie") return [
      { tag: "donnee", titre: "Composition", texte: C.composition + ".", simple: "Surtout du coton, avec un peu d'élasthanne et de polyester.", source: "chaussettes.json › models › composition" },
      { tag: "manquant", titre: "Tenue à la pluie", texte: "Aucune donnée d'imperméabilité dans le fichier. Le musée ne la déduit pas de la composition." },
      { tag: "conseil", titre: "Ce que cela change pour vous", texte: "Pour la pluie, la composition est la seule information textile disponible ici.", simple: "La fiche ne dit pas si la chaussette résiste à l'eau : seule la composition est connue.", pourquoi },
      { tag: "manquant", titre: "Seconde vie", texte: "Aucune mention de réemploi ou de recyclage dans le fichier." },
      { tag: "donnee", titre: "Poids", texte: pourDisplay(C.poids) + " kg pour le lot.", source: "chaussettes.json › communicationWeight" },
      avis, triAvis,
      { tag: "futur", titre: "En 2046", texte: u.futur }
    ];
    if (u.id === "chemins") return [
      { tag: "donnee", titre: "Renforts", texte: C.renforts.join(" "), simple: "Le talon et la pointe sont renforcés.", source: "chaussettes.json › productBenefits" },
      { tag: "donnee", titre: "Bouclette", texte: C.bouclette, simple: "Un tissu plus épais aux endroits qui frottent.", source: "chaussettes.json › functionalities" },
      { tag: "donnee", titre: "Tests", texte: C.tests, simple: "Des tests d'usure et de lavage ont été faits.", source: "chaussettes.json › labTests" },
      { tag: "conseil", titre: "Pour le sentier", texte: "Les renforts sont décrits comme une résistance au frottement : c'est la partie à regarder pour la marche sur chemin.", simple: "Regardez le talon et la pointe : ce sont les zones renforcées.", pourquoi },
      { tag: "manquant", titre: "Type de terrain", texte: "Le fichier dit que des tests ont lieu sur le terrain, mais ne précise pas lesquels." },
      avis, triAvis,
      { tag: "futur", titre: "En 2046", texte: u.futur }
    ];
    // taille : curseur de pointure
    return [
      { tag: "donnee", titre: "Tailles du fichier", texte: tailles + ".", source: "chaussettes.json › models › skus" },
      { tag: "manquant", titre: "Correspondance en cm", texte: "Aucune hauteur de pied n'est donnée : seule la pointure sert de repère." },
      { tag: "manquant", titre: "Statut des références", texte: "Le fichier signale un statut « CORRUPTED » sur ces trois références : à vérifier avant d'afficher un stock.", source: "chaussettes.json › skus › state" },
      { id: "conseil-pointure", tag: "conseil", titre: "Votre pointure", widget: "pointure", pourquoi },
      avis, triAvis,
      { tag: "futur", titre: "En 2046", texte: u.futur }
    ];
  }

  const G = P.gravel;
  const poidsTxt = G.tailles.filter(t => t.poids).map(t => t.label + " " + t.poids + " kg").join(", ");
  if (u.id === "essai") return [
    { tag: "conseil", titre: "Rouler", widget: "rouler" },
    { tag: "conseil", titre: "Essai de largeur de pneu", widget: "pneu", pourquoi },
    { tag: "conseil", titre: "Essai de charge", widget: "charge", pourquoi },
    { tag: "conseil", titre: "Essai de taille", widget: "taille", pourquoi },
    { tag: "donnee", titre: "Freins", texte: G.freins + ".", source: "velo.json › productBenefits" },
    { tag: "manquant", titre: "Essai sur route", texte: "Le fichier ne décrit aucun essai de conduite : ce banc compare seulement les valeurs ci-dessus." },
    { tag: "futur", titre: "En 2046", texte: u.futur }
  ];
  if (u.id === "chemins") return [
    { tag: "donnee", titre: "Pneus", texte: G.pneus + ".", simple: "Des pneus larges de 45 mm environ.", source: "velo.json › productBenefits › rendement" },
    { tag: "donnee", titre: "Largeur maximale", texte: "Le cadre accepte des pneus jusqu'à " + G.pneusMax + ".", source: "velo.json › functionalities › CADRE" },
    { tag: "conseil", titre: "Votre pneu", texte: "Pour rester dans la plage documentée, ne montez pas plus large que " + G.pneusMax + ".", simple: "Ne prenez pas un pneu plus large que 50 mm.", pourquoi },
    { tag: "donnee", titre: "Freinage", texte: G.freins + ".", source: "velo.json › productBenefits" },
    { tag: "donnee", titre: "Charge", texte: "Poids maximum cycliste + équipement : 110 kg.", source: "velo.json › usageRestriction" },
    { tag: "donnee", titre: "Accessoire cité", texte: "Stickers de protection du cadre, référence " + G.stickers + ", prévus pour sacoches.", source: "velo.json › functionalities › PROTECTION DU CADRE" },
    { tag: "manquant", titre: "Autres accessoires", texte: "Sacoches, pompe, casque : rien n'est documenté ici, donc rien n'est présenté comme compatible." },
    { tag: "futur", titre: "En 2046", texte: u.futur }
  ];
  if (u.id === "technique") return [
    { tag: "donnee", titre: "Transmission", texte: G.transmission + ".", simple: "12 vitesses avec un seul plateau devant.", source: "velo.json › productBenefits" },
    { tag: "donnee", titre: "Cadre et fourche", texte: "Cadre 100 % aluminium, 1870 g en taille M. " + G.fourche + ".", source: "velo.json › models › composition, functionalities" },
    { tag: "donnee", titre: "Poids par taille", texte: poidsTxt + ".", source: "velo.json › functionalities › POIDS DU VELO" },
    { tag: "donnee", titre: "Tests", texte: G.tests + ".", source: "velo.json › labTests" },
    { tag: "donnee", titre: "Pièces détachées", texte: "Une page de pièces détachées est référencée dans le fichier.", source: "velo.json › sparePartsUrl" },
    { tag: "manquant", titre: "Impact carbone", texte: "Aucune donnée d'impact carbone pour ce vélo." },
    { tag: "manquant", titre: "Réparabilité", texte: "Le fichier ne dit pas si ce vélo est réparable : il renvoie seulement vers des pièces." },
    { tag: "conseil", titre: "Par où commencer", texte: "Freinage, transmission et poids sont les valeurs les plus précises du fichier.", simple: "Commencez par les freins, puis la transmission.", pourquoi },
    avis, triAvis,
    { tag: "futur", titre: "En 2046", texte: u.futur }
  ];
  // taille : curseur de hauteur
  return [
    { tag: "donnee", titre: "Hauteurs recommandées", texte: G.tailles.filter(t => t.hauteur).map(t => t.label + " : " + t.hauteur[0] + "–" + t.hauteur[1] + " cm").join(" · ") + ".", source: "velo.json › functionalities › CHOISIR LA TAILLE" },
    { tag: "donnee", titre: "Conseil du guide", texte: "« Si vous êtes entre 2 tailles, en prenant la plus petite »", simple: "Entre deux tailles, le guide conseille la plus petite.", source: "velo.json › functionalities › CHOISIR LA TAILLE" },
    { tag: "manquant", titre: "Taille XXL", texte: "Présente dans le fichier, sans hauteur ni poids documentés." },
    { id: "conseil-taille", tag: "conseil", titre: "Votre taille", widget: "taille", pourquoi },
    avis, triAvis,
    { tag: "futur", titre: "En 2046", texte: u.futur }
  ];
}

// Curseurs : le texte du conseil change quand on les bouge
function widgetPour(type, ctx, conteneur) {
  const P = CAPSULES_PRODUITS;
  const sortie = elt("p", "sortie");
  const curseur = document.createElement("input");
  curseur.type = "range";
  curseur.className = "curseur";
  if (type === "taille") {
    curseur.min = 150; curseur.max = 205; curseur.value = ctx.taille;
    const maj = () => {
      const h = Number(curseur.value);
      const t = tailleParHauteur(h);
      const label = h + " cm";
      sortie.textContent = t
        ? "Pour " + label + ", la taille indicative documentée est " + t.label + " (" + t.hauteur[0] + "–" + t.hauteur[1] + " cm)."
        : "Pour " + label + ", hors des hauteurs documentées (154 à 200 cm).";
      ctx.taille = h;
    };
    curseur.addEventListener("input", maj);
    maj();
    conteneur.append(elt("label", "", "Votre taille (cm)"), curseur, sortie);
    return;
  }
  if (type === "enfiler") {
    const b = elt("button", "", "Enfiler une paire");
    b.type = "button";
    const maj = () => {
      const r = Math.ceil(buffRestant("chaussettes"));
      sortie.textContent = r > 0
        ? "Chaussettes enfilées : encore " + r + " s. Dans le musée, appuyez sur Espace pour sauter."
        : "Dans le jeu, les chaussettes enfilées permettent de sauter pendant 7 secondes (touche Espace). Effet imaginé par le musée : le fichier produit ne dit rien de tel.";
    };
    b.addEventListener("click", () => { activerBuff("chaussettes"); maj(); });
    maj();
    conteneur.append(b, sortie);
    return;
  }
  if (type === "rouler") {
    const b = elt("button", "", "Monter sur le vélo d'essai");
    b.type = "button";
    const dispo = ctx.depuis === "ville";
    b.disabled = !dispo;
    sortie.textContent = dispo
      ? "Le vélo d'essai est amené à côté de vous. Sa vitesse est une règle du jeu, pas une donnée du fichier."
      : "Sortez du bâtiment pour rouler.";
    b.addEventListener("click", () => quitterCapsulePour(amenerVeloEtMonter));
    conteneur.append(b, sortie);
    return;
  }
  if (type === "zones") {
    const boutons = elt("div", "zones");
    sortie.textContent = "Aucune zone choisie.";
    ZONES_PIED.forEach(([id, libelle, texte]) => {
      const b = elt("button", "", libelle);
      b.type = "button";
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", () => {
        boutons.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", "false"));
        b.setAttribute("aria-pressed", "true");
        sortie.textContent = texte;
      });
      boutons.append(b);
    });
    conteneur.append(boutons, sortie);
    return;
  }
  if (type === "pneu" || type === "charge") {
    const limite = parseInt(type === "pneu" ? P.gravel.pneusMax : P.gravel.charge.match(/\d+/)[0], 10);
    const unite = type === "pneu" ? " mm" : " kg";
    curseur.min = type === "pneu" ? 35 : 40;
    curseur.max = type === "pneu" ? 60 : 140;
    curseur.step = 5;
    curseur.value = type === "pneu" ? ctx.pneu : ctx.charge;
    const maj = () => {
      const v = Number(curseur.value);
      const dans = v <= limite;
      sortie.textContent = type === "pneu"
        ? "Pneu de " + v + unite + " : " + (dans ? "dans la largeur maximale documentée (" + P.gravel.pneusMax + ")." : "au-delà de la largeur maximale documentée (" + P.gravel.pneusMax + ").")
        : "Charge de " + v + unite + " : " + (dans ? "sous la limite documentée de " + limite + " kg." : "au-dessus de la limite documentée de " + limite + " kg, à ne pas dépasser.");
      if (type === "pneu") ctx.pneu = v; else ctx.charge = v;
    };
    curseur.addEventListener("input", maj);
    maj();
    conteneur.append(elt("label", "", type === "pneu" ? "Largeur du pneu (mm)" : "Poids cycliste + équipement (kg)"), curseur, sortie);
    return;
  }
  curseur.min = 34; curseur.max = 47; curseur.value = ctx.pointure;
  const maj = () => {
    const p = Number(curseur.value);
    const g = groupePointure(p);
    const t = g ? P.chaussettes.tailles.find(x => x.label === g) : null;
    sortie.textContent = t
      ? "Pointure " + p + " : groupe " + g + ", " + (t.dispo ? "disponible" : "non disponible dans le fichier") + ", " + pourDisplay(t.poids) + " kg."
      : "Pointure " + p + " : hors des groupes du fichier (35 à 46).";
    ctx.pointure = p;
  };
  curseur.addEventListener("input", maj);
  maj();
  conteneur.append(elt("label", "", "Votre pointure"), curseur, sortie);
}

// IA : vérifie au démarrage si le serveur a une clé (sinon le bouton n'apparaît pas)
window.IA_DISPO = false;
if (location.protocol.startsWith("http")) fetch("/api/statut").then((r) => r.json()).then((d) => { window.IA_DISPO = !!d.ia; }).catch(() => { window.IA_DISPO = false; });

// Réécrit en langage simple les blocs de texte de la fiche, un par un, via le serveur
async function lancerIA() {
  const c = capsule;
  const u = c.usage ? USAGES[c.prod].find((x) => x.id === c.usage) : null;
  if (!u) return;
  if (c.profil === "expert") {
    // Expert : les textes d'origine sont déjà les plus précis, rien à réécrire
    c.iaOn = false;
    c.iaEtat = "Profil expert : textes d'origine, sans réécriture.";
    return rendreCapsule();
  }
  c.iaOn = true; c.ia = c.ia || {};
  c.iaEtat = "Réécriture en cours avec l'IA…";
  rendreCapsule();
  const blocs = blocsPour(c.prod, u, c);
  try {
    for (let bi = 0; bi < blocs.length; bi++) {
      const b = blocs[bi];
      const cle = c.prod + "|" + c.usage + "|" + bi + "|" + c.profil;
      if (b.widget || !b.texte || c.ia[cle]) continue;
      const r = await fetch("/api/reformuler", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ texte: b.texte, profil: c.profil, contexte: P_NOM(c.prod) + " · " + b.titre }),
      });
      if (!r.ok) {
        const info = await r.json().catch(() => ({}));
        throw new Error(info.raison || ("HTTP " + r.status));
      }
      c.ia[cle] = (await r.json()).texte;
    }
    c.iaEtat = "";
  } catch (e) {
    c.iaOn = false;
    c.iaEtat = "L'IA n'a pas répondu (" + e.message + ") : les textes d'origine sont affichés.";
  }
  rendreCapsule();
}
const P_NOM = (prod) => CAPSULES_PRODUITS[prod].nom;

// Blocs de la fiche : socle commun + compléments du défi Décathlon (lot, atelier, recommandations)
function blocsPour(prod, usage, ctx) {
  const liste = blocsPourBase(prod, usage, ctx);
  if (prod === "chaussettes") {
    // Choix du lot : le fichier ne documente qu'un seul lot, aucun autre n'est inventé
    liste.splice(1, 0, { tag: "donnee", titre: "Choix du lot", texte: "Le fichier ne documente qu'un seul lot : " + CAPSULES_PRODUITS.chaussettes.lot + " à " + euros(CAPSULES_PRODUITS.chaussettes.prix) + ", soit " + euros(CAPSULES_PRODUITS.chaussettes.prix / 3) + " la paire (calcul).", source: "chaussettes.json › lot, prix" });
  } else if (prod === "gravel") {
    liste.push({ tag: "manquant", titre: "Disponibilité en atelier", texte: "Le fichier ne donne aucune information sur la disponibilité en atelier ni sur l'entretien : rien n'est affiché à ce sujet." });
    if (usage.id === "chemins" || usage.id === "essai") {
      liste.push({ tag: "conseil", titre: "Équipements à prévoir", texte: "Casque obligatoire, lampe et sonnette : à essayer dans le jeu avant de rouler. Siège enfant ou remorque à l'arrière : à choisir au moment de monter sur le vélo. Ces équipements sont ajoutés par le musée, sans fiche technique dans le fichier.", simple: "Un casque, une lampe et une sonnette, et si besoin un siège ou une remorque pour un enfant." });
    }
  }
  return liste;
}

// Rendu de la capsule
function rendreCapsule() {
  const c = capsule;
  const P = CAPSULES_PRODUITS[c.prod];
  const pn = $("capsule-panneau");
  pn.innerHTML = "";
  pn.className = "panneau capsule " + (c.contraste ? "contraste " : "") + (c.grand ? "grand " : "") + (c.epuree ? "epuree" : "");
  // Interface selon l'objet : fiche simple pour un objet basique, fiche détaillée pour un objet technique
  const basique = c.prod === "chaussettes";
  pn.classList.add(basique ? "fiche-basique" : "fiche-technique");
  const u = c.usage ? USAGES[c.prod].find(x => x.id === c.usage) : null;
  if (u) pn.style.setProperty("--d1", u.decor[0]), pn.style.setProperty("--d2", u.decor[1]);

  const tete = elt("div", "capsule-tete");
  tete.append(elt("span", "badge", "Capsule temporelle · 2046 · " + (basique ? "objet basique" : "objet technique")), elt("h2", "", P.nom));
  tete.append(elt("p", "capsule-meta", P.marque + " · " + P.nature + " · " + (c.prod === "gravel" ? euros(P.prix) : euros(P.prix) + " le lot de 3 paires")));
  if (PHOTOS && IMAGES[c.prod]) {
    const photo = document.createElement("img");
    photo.className = "capsule-photo";
    photo.src = IMAGES[c.prod];
    photo.alt = "Photo du produit : " + P.nom;
    tete.prepend(photo);
  }
  pn.append(tete);

  if (!u) {
    pn.append(elt("p", "description", "Choisissez ce que vous voulez faire. Le même objet change de décor, d'explications et d'interactions."));
    const liste = elt("div", "usages");
    USAGES[c.prod].forEach(x => {
      const b = elt("button", "usage");
      b.type = "button";
      b.style.setProperty("--d1", x.decor[0]); b.style.setProperty("--d2", x.decor[1]);
      b.append(elt("b", "", x.titre), elt("span", "", x.ambiance));
      b.addEventListener("click", () => choisirUsage(x.id));
      liste.append(b);
    });
    pn.append(liste);
  } else {
    if (!basique) {
      // Fiche technique : les caractéristiques clés avant les explications détaillées
      const specs = elt("dl", "specs");
      [["Cadre", "100 % aluminium, 1870 g en taille M"], ["Transmission", P.transmission], ["Pneus", P.pneus], ["Freins", P.freins], ["Fourche", P.fourche], ["Charge maximale", P.charge]]
        .forEach(([k, v]) => specs.append(elt("dt", "", k), elt("dd", "", v)));
      pn.append(specs);
    }
    pn.append(elt("div", "decor", "Décor : " + u.ambiance + " (décor imaginé par le musée)"));
    const lecture = elt("div", "lecture");
    const seg = elt("div", "seg");
    seg.setAttribute("role", "group");
    seg.setAttribute("aria-label", "Profil de lecture");
    [["debutant", "Débutant"], ["intermediaire", "Intermédiaire"], ["expert", "Expert"]].forEach(([v, l]) => {
      const b = elt("button", "", l);
      b.type = "button";
      b.setAttribute("aria-pressed", String(c.profil === v));
      b.addEventListener("click", () => { c.profil = v; if (c.iaOn) lancerIA(); else rendreCapsule(); });
      seg.append(b);
    });
    const bouton = (libelle, actif, action) => {
      const b = elt("button", "", libelle);
      b.type = "button";
      b.setAttribute("aria-pressed", String(!!actif));
      b.addEventListener("click", action);
      return b;
    };
    lecture.append(seg,
      bouton("Lecture épurée", c.epuree, () => { c.epuree = !c.epuree; rendreCapsule(); }),
      bouton("Texte plus grand", c.grand, () => { c.grand = !c.grand; rendreCapsule(); }),
      bouton("Contraste renforcé", c.contraste, () => { c.contraste = !c.contraste; rendreCapsule(); }),
      bouton("Écouter", false, ecouter),
      bouton("Changer d'usage", false, () => { c.usage = null; rendreCapsule(); }));
    if (window.IA_DISPO) lecture.append(bouton("Adapter avec l'IA", !!c.iaOn, () => (c.iaOn ? (c.iaOn = false, rendreCapsule()) : lancerIA())));
    pn.append(lecture);
    pn.append(elt("p", "explication", "Profil " + PROFILS[c.profil] + " : les informations sont classées pour ce profil et cet usage."));
    if (c.iaEtat) { const etat = elt("p", "explication", c.iaEtat); etat.setAttribute("role", "status"); pn.append(etat); }

    const liste = elt("div", "blocs");
    blocsPour(c.prod, u, c).forEach((b, bi) => {
      const bloc = elt("section", "bloc-c " + TAG[b.tag][1]);
      const entete = elt("div", "entete-bloc");
      entete.append(elt("span", "chip " + TAG[b.tag][1], TAG[b.tag][0]), elt("h3", "", b.titre));
      bloc.append(entete);
      const cleIA = c.prod + "|" + c.usage + "|" + bi + "|" + c.profil;
      const reforme = c.iaOn && c.ia ? c.ia[cleIA] : null;
      const texte = reforme || (((basique || c.profil === "debutant") && b.simple) ? b.simple : b.texte);
      if (b.widget) {
        const zone = elt("div", "widget");
        widgetPour(b.widget, c, zone);
        bloc.append(zone);
      } else {
        bloc.append(elt("p", "corps", texte));
      }
      if (reforme) bloc.append(elt("p", "source", "Texte réécrit par l'IA à partir du texte du fichier (aucune information ajoutée)."));
      if (b.source) bloc.append(elt("p", "source", "Source : " + b.source));
      if (b.pourquoi && !c.epuree) {
        const explic = elt("p", "pourquoi", b.pourquoi);
        explic.hidden = true;
        const q = elt("button", "lien-pourquoi", "Pourquoi cette information ?");
        q.type = "button";
        q.addEventListener("click", () => { explic.hidden = !explic.hidden; });
        bloc.append(q, explic);
      }
      liste.append(bloc);
    });
    pn.append(liste);
    pn.append(elt("p", "legende", "Donnée produit : présente dans le fichier · Conseil : calculé selon votre choix · Futur imaginé : fiction du musée · Archive manquante : absente du fichier, jamais inventée."));
  }
  const pied = elt("div", "actions");
  const fermer = elt("button", "bouton", "Retour à la salle");
  fermer.type = "button";
  fermer.addEventListener("click", fermerCapsule);
  pied.append(fermer);
  pn.append(pied);
  (pn.querySelector(".usage, .seg button, .bloc-c, button") || fermer).focus();
}

// ----- Fiches : ouverture, usages, lecture (repris de la version « ville ») -----
// Une récompense de jetons par usage lu, une seule fois par fiche.
const GAIN_FICHE = 5;
const CAPSULES_LUES = [];
function capsuleEstOuverte() { return capsule !== null; }

function choisirUsage(id) {
  capsule.usage = id;
  const cle = "capsule:" + capsule.prod + ":" + id;
  if (!CAPSULES_LUES.includes(cle)) {
    CAPSULES_LUES.push(cle);
    STATE.tokens += GAIN_FICHE;
    save(); refreshHud();
    say("+" + GAIN_FICHE + " jetons : fiche lue", 2200);
  }
  rendreCapsule();
}
function ecouter() {
  if (!("speechSynthesis" in window)) { say("Synthèse vocale indisponible sur ce navigateur.", 3000); return; }
  speechSynthesis.cancel();
  const txt = Array.from($("capsule-panneau").querySelectorAll(".bloc-c")).map(b => b.textContent.replace(/Source :.*/, "")).join(". ");
  const u = new SpeechSynthesisUtterance(txt);
  u.lang = "fr-FR";
  speechSynthesis.speak(u);
}
function ouvrirCapsule(prod, i = 0, depuis = "ville") {
  capsule = { prod, usage: null, i, depuis, profil: "debutant", contraste: false, grand: false, epuree: false, taille: 175, pointure: 37, pneu: 45, charge: 80 };
  rendreCapsule();
  $("capsule").hidden = false;
}
// Fiche Décathlon complète (prototype intégré dans un cadre), ouverte depuis le stand
function ouvrirFicheDecathlon(prod) {
  capsule = { prod, usage: null, i: 0, depuis: "decathlon", iframe: true };
  const pn = $("capsule-panneau");
  pn.className = "panneau capsule decathlon-cadre";
  pn.innerHTML = "";
  const haut = elt("div", "decathlon-haut");
  const titre = elt("p", "capsule-meta", "Fiche produit Décathlon");
  const fermer = elt("button", "exm-btn primary", "Fermer la fiche");
  fermer.type = "button";
  fermer.addEventListener("click", fermerCapsule);
  haut.append(titre, fermer);
  const cadre = document.createElement("iframe");
  cadre.className = "decathlon-iframe";
  cadre.title = "Fiche produit Décathlon";
  cadre.src = "decathlon/index.html?ia=non#/produit/" + encodeURIComponent(prod) + "?profil=debutant";
  pn.append(haut, cadre);
  $("capsule").hidden = false;
  fermer.focus();
}
function fermerCapsule() {
  $("capsule").hidden = true;
  $("capsule-panneau").innerHTML = "";
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  capsule = null;
}
// Ferme la fiche, puis lance une action (ex. amener le vélo d'essai)
function quitterCapsulePour(action) {
  fermerCapsule();
  action();
}
window.addEventListener("keydown", (e) => { if (capsule && e.key === "Escape") fermerCapsule(); });
