/* ==========================================================
   ÉQUIPEMENT DU VÉLO D'ESSAI (ville)
   - Avant de monter : choix obligatoire d'un casque (plusieurs couleurs)
     et choix facultatif d'un accessoire à l'arrière (siège enfant ou remorque).
     Un enfant est installé avec l'accessoire choisi.
   - Pendant la conduite : L allume ou éteint la lampe, B fait sonner la sonnette.
   Les casques et accessoires sont ajoutés par le musée : leur fiche technique
   n'est pas dans le fichier produit.
   ========================================================== */

const CASQUES = [
  { id: "rouge", nom: "Rouge", hex: 0xd7141a },
  { id: "bleu", nom: "Bleu", hex: 0x1d4ed8 },
  { id: "jaune", nom: "Jaune", hex: 0xf5c400 },
  { id: "blanc", nom: "Blanc", hex: 0xf4f4f8 },
];
const ACCESSOIRES_ARRIERE = [
  { id: "aucun", nom: "Aucun" },
  { id: "siege", nom: "Siège enfant (enfant inclus)" },
  { id: "remorque", nom: "Remorque vélo (enfant inclus)" },
];
// Choix du visiteur pour la prochaine sortie
const EQUIP = { casque: null, arriere: "aucun" };
let equipAction = null;   // ce qui se passe quand on valide (monter sur le vélo)

/* ---------- Fenêtre de choix ---------- */
const estOuvertEquipement = () => { const el = $("equipement"); return !!el && !el.hidden; };

function construireChoix(conteneur, nom, options, valeur, quandChange) {
  conteneur.textContent = "";
  options.forEach((o) => {
    const id = nom + "-" + o.id;
    const saisie = document.createElement("input");
    saisie.type = "radio"; saisie.name = nom; saisie.id = id; saisie.value = o.id; saisie.checked = o.id === valeur;
    const etiquette = document.createElement("label");
    etiquette.htmlFor = id; etiquette.className = "equip-option";
    if (o.hex != null) {
      const pastille = document.createElement("span");
      pastille.className = "equip-pastille";
      pastille.style.background = "#" + o.hex.toString(16).padStart(6, "0");
      etiquette.append(pastille);
    }
    etiquette.append(o.nom);
    saisie.addEventListener("change", () => quandChange(o.id));
    conteneur.append(saisie, etiquette);
  });
}

function ouvrirEquipement(surValider) {
  equipAction = surValider;
  construireChoix($("equipCasques"), "casque", CASQUES, EQUIP.casque, (id) => { EQUIP.casque = id; $("equipValider").disabled = false; });
  construireChoix($("equipArriere"), "arriere", ACCESSOIRES_ARRIERE, EQUIP.arriere, (id) => { EQUIP.arriere = id; });
  $("equipValider").disabled = !EQUIP.casque;
  $("equipement").hidden = false;
  const premier = $("equipement").querySelector("input:checked, input");
  if (premier) premier.focus();
  announce("Avant de monter : choisissez un casque. Choix obligatoire.");
}

function fermerEquipement() {
  $("equipement").hidden = true;
  equipAction = null;
}
function annulerEquipement() {
  fermerEquipement();
  say("Vous restez à pied.", 2000);
}
function validerEquipement() {
  if (!EQUIP.casque) return;   // le casque est obligatoire
  const action = equipAction;
  fermerEquipement();
  if (action) action();
}

$("equipValider").addEventListener("click", validerEquipement);
$("equipAnnuler").addEventListener("click", annulerEquipement);

/* ---------- Modèles : accessoires et lampe (coordonnées du vélo, avant = +z) ---------- */
function ajouterAccessoiresVelo(corps) {
  const noir = matStd(0x15171b, { roughness: 0.5 });
  const acier = matStd(0xc9ced6, { metalness: 0.8, roughness: 0.25 });
  const plastique = matStd(0x2f6db3, { roughness: 0.6 });
  // Siège enfant : porte-bagages, coque et dossier, un enfant assis dedans
  const siege = new THREE.Group(); siege.visible = false; corps.add(siege);
  boite(0.5, 0.05, 0.5, acier, 0, 1.1, -1.45, siege);
  boite(0.42, 0.2, 0.42, plastique, 0, 1.23, -1.5, siege);
  boite(0.42, 0.5, 0.06, plastique, 0, 1.45, -1.72, siege);
  const enfantS = visiteur3D({ veste: 0xf472b6, pant: 0x2a2f3a, chaussure: 0x2b2b2b });
  enfantS.scale.setScalar(0.95);
  enfantS.position.set(0, 1.23, -1.5);
  enfantS.rotation.y = 0;
  enfantS.userData.jg.rotation.x = enfantS.userData.jd.rotation.x = -Math.PI / 2;   // assis
  enfantS.position.y = 1.23 - 0.82 * 0.95;
  siege.add(enfantS);
  // Remorque : tige d'attelage, caisse avec parois, deux roues, un enfant à l'intérieur
  const remorque = new THREE.Group(); remorque.visible = false; corps.add(remorque);
  remorque.add(tuyau(new THREE.Vector3(0, 0.85, -1.1), new THREE.Vector3(0, 1.0, -2.1), 0.03, acier));
  boite(1.0, 0.05, 1.2, plastique, 0, 1.0, -2.3, remorque);             // plancher
  boite(1.0, 0.6, 0.05, plastique, 0, 1.3, -1.75, remorque);            // parois
  boite(1.0, 0.6, 0.05, plastique, 0, 1.3, -2.85, remorque);
  boite(0.05, 0.6, 1.2, plastique, -0.5, 1.3, -2.3, remorque);
  boite(0.05, 0.6, 1.2, plastique, 0.5, 1.3, -2.3, remorque);
  [-0.55, 0.55].forEach((x) => {
    const roue = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 8, 24), noir);
    roue.rotation.y = Math.PI / 2; roue.position.set(x, 0.8, -2.3); remorque.add(roue);
  });
  const enfantR = visiteur3D({ veste: 0x22c55e, pant: 0x2a2f3a, chaussure: 0x2b2b2b });
  enfantR.scale.setScalar(0.95);
  enfantR.position.set(0, 1.0, -2.3);
  remorque.add(enfantR);
  return { siege, remorque };
}

function ajouterLampe(corps, mesh) {
  const ampoule = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.1), lumineux(0x555555));
  ampoule.position.set(0, 1.2, 1.12); corps.add(ampoule);
  const halo_ = halo(0xfff1c4, 1.1, 0);
  halo_.position.set(0, 1.2, 1.2); corps.add(halo_);
  // Faisceau : spot attaché au vélo, orienté vers l'avant
  const spot = new THREE.SpotLight(0xfff1c4, 0, 14, 0.5, 0.6, 1.2);
  spot.position.set(0, 1.0, 0.9); spot.castShadow = false;
  const cible = new THREE.Object3D(); cible.position.set(0, 0.2, 9);
  mesh.add(spot, cible); spot.target = cible;
  return { on: false, ampoule, halo: halo_, spot };
}

/* ---------- Actions pendant la conduite ---------- */
function appliquerEquipement(velo) {
  const choix = CASQUES.find((c) => c.id === EQUIP.casque) || CASQUES[0];
  if (velo.cycliste && velo.cycliste.userData.casque) velo.cycliste.userData.casque.material.color.setHex(choix.hex);
  velo.acc.siege.visible = EQUIP.arriere === "siege";
  velo.acc.remorque.visible = EQUIP.arriere === "remorque";
  velo.lampe.on = false; velo.lampe.spot.intensity = 0; velo.lampe.halo.material.opacity = 0;
}

function basculerLampe(velo) {
  const l = velo.lampe;
  l.on = !l.on;
  l.spot.intensity = l.on ? 2.2 : 0;
  l.halo.material.opacity = l.on ? 0.8 : 0;
  l.ampoule.material.color.setHex(l.on ? 0xfff6d6 : 0x555555);
  say(l.on ? "Lampe allumée." : "Lampe éteinte.", 1800);
}

// Sonnette : deux « ding » synthétisés (Web Audio, sans fichier)
function sonnette() {
  const a = audio(); if (!a) return;
  [[0, 1900], [0.14, 2400]].forEach(([decalage, hz]) => {
    const t = a.currentTime + decalage;
    const o = a.createOscillator(), g = a.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(hz, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.65);
  });
  say("Ding ding !", 1200);
}
