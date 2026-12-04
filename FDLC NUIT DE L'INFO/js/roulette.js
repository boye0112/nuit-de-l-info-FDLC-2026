/* ==========================================================
   ROULETTE DU CASINO : un vrai jeu, sans jetons.
   On s'approche d'une roulette, la caméra se rapproche de la roue
   (comme pour le croupier). Chaque lancer fait tourner la roue et la
   bille, qui s'arrête dans une case. Objectif : tomber sur une
   case marquée du logo de La Nuit de l'Info. Chaque logo trouvé
   allume davantage la ville.
   ========================================================== */
const CASES_ROUE = 12;                 // cases de la roue
const ROULETTE_LOGOS = [1, 5, 9];      // cases marquées du logo de La Nuit de l'Info
const ROULETTE_OBJECTIF = 1;           // logo à trouver : il allume la ville et déverrouille la fin du jeu
const VILLE_OBJECTIF = ROULETTE_OBJECTIF;
const ROULETTE_DUREE = 4.6;            // secondes d'un lancer
const RAYON_BILLE = 0.42;              // rayon des cases sur la roue
const CENTRE_ROUE = { x: -1.05, y: 1.18 };

// Progrès partagé : reste pendant la visite, réinitialisé au lancement du site
const PROGRES_NUIT = { logos: 0 };
const fractionVille = () => Math.min(1, PROGRES_NUIT.logos / VILLE_OBJECTIF);

let partieRoulette = null;   // { r, anim } quand une roulette est ouverte

const estOuvertRoulette = () => partieRoulette !== null;
const modulo2pi = (a) => ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);

// Ouvre la table : la caméra se rapproche de la roue, du côté où se trouve le visiteur
function ouvrirRoulette(r, depuis) {
  partieRoulette = { r, anim: null };
  r.enJeu = true;                    // la roue reste figée pendant la partie : la bille reste dans sa case
  const centre = new THREE.Vector3();
  r.roue.updateWorldMatrix(true, false);
  r.roue.getWorldPosition(centre);
  let dx = depuis.x - centre.x, dz = depuis.z - centre.z;
  const n = Math.hypot(dx, dz) || 1;
  dx /= n; dz /= n;
  cine = {
    pos: new THREE.Vector3(centre.x + dx * 1.9, 2.5, centre.z + dz * 1.9),
    cible: new THREE.Vector3(centre.x, 1.25, centre.z),
  };
  $("roulette").hidden = false;
  rafraichirRoulette(`Tentez votre chance : ${ROULETTE_OBJECTIF === 1 ? "un logo" : ROULETTE_OBJECTIF + " logos"} de La Nuit de l'Info sur la roue. Aucun jeton n'est engagé.`);
  $("rouletteLancer").focus();
  announce("Roulette ouverte. Touche E pour lancer la bille.");
}

function fermerRoulette() {
  if (!partieRoulette || partieRoulette.anim) return;   // on ne quitte pas pendant un lancer
  partieRoulette.r.enJeu = false;
  partieRoulette = null;
  cine = null;
  $("roulette").hidden = true;
}

// Lancer : la roue tourne ~3 tours, la bille ~5 tours en sens inverse, et les deux
// s'arrêtent sur la case tirée (les angles sont calculés pour tomber juste dessus)
function lancerRoulette() {
  const p = partieRoulette;
  if (!p || p.anim || PROGRES_NUIT.logos >= ROULETTE_OBJECTIF) return;
  const r = p.r;
  const k = Math.floor(Math.random() * CASES_ROUE);
  const aK = (k + 0.5) * 2 * Math.PI / CASES_ROUE;      // angle de la case sur la roue
  const th0 = r.roue.rotation.y, ph0 = r.angleBille;
  const thFin = th0 + 2 * Math.PI * (3 + Math.random() * 2);
  // Position de la case dans le repère de la table : aK - thFin ; la bille doit y arriver
  const cible = aK - thFin;
  const dPh = -2 * Math.PI * (5 + Math.floor(Math.random() * 2)) - modulo2pi(ph0 - cible);
  p.anim = { k, t0: performance.now() / 1000, th0, thFin, ph0, dPh };
  r.enJeu = true;
  rafraichirRoulette("La bille tourne…");
}

// Appelée à chaque image : fait avancer le lancer, puis annonce le résultat
function majRoulette(t) {
  const p = partieRoulette;
  if (!p || !p.anim) return;
  const a = p.anim, r = p.r;
  const s = Math.min(1, (t - a.t0) / ROULETTE_DUREE);
  const e = 1 - Math.pow(1 - s, 3);                    // ralentissement progressif
  r.roue.rotation.y = a.th0 + (a.thFin - a.th0) * e;
  r.axe.rotation.y = r.roue.rotation.y;
  r.angleBille = a.ph0 + a.dPh * e;
  r.bille.position.set(CENTRE_ROUE.x + Math.cos(r.angleBille) * RAYON_BILLE, 1.25, Math.sin(r.angleBille) * RAYON_BILLE);
  if (s >= 1) terminerLancer(a.k);
}

function terminerLancer(k) {
  const p = partieRoulette;
  p.anim = null;
  const logo = ROULETTE_LOGOS.includes(k);
  if (logo) PROGRES_NUIT.logos++;
  if (logo && PROGRES_NUIT.logos >= ROULETTE_OBJECTIF) {
    rafraichirRoulette("Logo trouvé ! La ville s'illumine et la fin du jeu est déverrouillée.", true);
    say("Logo de La Nuit de l'Info trouvé : toute la ville s'illumine.", 4200);
  } else if (logo) {
    rafraichirRoulette(`Logo trouvé ! ${PROGRES_NUIT.logos} sur ${ROULETTE_OBJECTIF} pour la fin du jeu.`);
  } else {
    rafraichirRoulette(`La bille tombe sur la case ${k + 1} : pas de logo cette fois.`);
  }
  announce($("rouletteRes").textContent);
}

function rafraichirRoulette(texte, fini = false) {
  $("rouletteRes").textContent = texte;
  $("rouletteCompte").textContent = `Logos Nuit de l'Info : ${PROGRES_NUIT.logos} / ${ROULETTE_OBJECTIF}`;
  $("rouletteTitre").textContent = "Roulette du casino";
  $("rouletteRegle").textContent = `Tombez ${ROULETTE_OBJECTIF === 1 ? "une fois" : ROULETTE_OBJECTIF + " fois"} sur une case du logo de La Nuit de l'Info (${ROULETTE_LOGOS.length} cases sur ${CASES_ROUE}).`;
  const occupee = !!(partieRoulette && partieRoulette.anim);
  $("rouletteLancer").disabled = occupee || fini || PROGRES_NUIT.logos >= ROULETTE_OBJECTIF;
  $("rouletteLancer").textContent = fini ? "Objectif atteint" : "Lancer la bille (E)";
}

// Touches pendant la partie
function toucheRoulette(k) {
  if (k === "escape") { fermerRoulette(); return true; }
  if (k === " " || k === "e" || k === "enter") { lancerRoulette(); return true; }
  return true;
}

// Ville : plus de logos trouvés, plus de fenêtres allumées, lampadaires plus vifs
let FENETRES_VILLE = [], LAMPES_VILLE = [];

// Boutons de la table (la souris fonctionne comme le clavier)
$("rouletteLancer").addEventListener("click", () => lancerRoulette());
$("rouletteFermer").addEventListener("click", () => fermerRoulette());
