/* ==========================================================
   VILLE OUVERTE : la rue du casino prolongée en quartier.
   Ce module est appelé par rue3d.js (ajouterVille). Il ajoute :
   - des îlots d'immeubles, bloquants, et des rues transversales
   - un boulevard en anneau où circule le trafic
   - des passants sur les trottoirs
   - le stand Décathlon : deux fiches (chaussettes, vélo gravel)
     à ouvrir avec E, comme dans la version « ville »
   - un vélo d'essai et une voiture : E pour monter, ZQSD pour
     conduire, E pour descendre
   - une mini-carte en haut à droite
   Les photos fournies (js/photos.js) habillent quelques façades
   quand PHOTOS vaut true dans contenu.js.
   ========================================================== */

// Pilotage : mêmes réglages que la version « ville »
const PARAM_VOITURE = { acc: 9, frein: 6, vmax: 24, recul: -7, tourne: 0.9, tourneV: 0.02, rayon: 1.2 };
const PARAM_VELO = { acc: 18, frein: 8, vmax: 13, recul: -3, tourne: 1.6, tourneV: 0.05, rayon: 0.6 };

// Anneau du boulevard (centres des voies) ; longueur calculée à partir de ces bornes
const ANNEAU = { xa: -102, xb: 102, za: 40, zb: 80 };
const ANNEAU_LG = 2 * ((ANNEAU.xb - ANNEAU.xa) + (ANNEAU.zb - ANNEAU.za));

// Accès de la fiche au vélo d'essai : rempli par ajouterVille (le vélo est un objet de la ville)
const VILLE = {};
function amenerVeloEtMonter() { if (VILLE.amenerVelo) VILLE.amenerVelo(); }

// Objets du stand Décathlon : une fiche à ouvrir pour chacun
const STAND_REDBULL = { x: 17.5, z: 13.8 };
const ARTEFACTS = [
  { produit: "gravel", nom: "Vélo gravel", x: 28.5, z: 13.8, couleur: "#7bd389" },
  { produit: "chaussettes", nom: "Chaussettes", x: 36, z: 13.8, couleur: "#ffc857" }
];

// Le sol du sud est à niveau ; seuls les trottoirs du nord et de l'avenue sont surélevés
function villeSol(x, z) { return z < 0 || (z > 9 && z < 19) ? 0.12 : 0; }
function villeDist(a, b) { return Math.hypot(a.x - b.x, a.z - b.z); }

// Point du boulevard à l'abscisse s (sens horaire vu de dessus)
function anneauPos(s) {
  const { xa, xb, za, zb } = ANNEAU;
  const segments = [[xa, za, xb, za], [xb, za, xb, zb], [xb, zb, xa, zb], [xa, zb, xa, za]];
  s = ((s % ANNEAU_LG) + ANNEAU_LG) % ANNEAU_LG;
  for (const [x0, z0, x1, z1] of segments) {
    const L = Math.hypot(x1 - x0, z1 - z0);
    if (s <= L) {
      const t = s / L;
      return { x: x0 + (x1 - x0) * t, z: z0 + (z1 - z0) * t, ang: Math.atan2(x1 - x0, z1 - z0) };
    }
    s -= L;
  }
  return { x: xa, z: za, ang: 0 };
}

// Photo fournie en texture (répétée ou recadrée) ; null si les photos sont coupées
const TEX_PHOTO = {};
function photoTex(cle, repX = 1, repY = 1, decalX = 0, decalY = 0) {
  if (!PHOTOS || !IMAGES[cle]) return null;
  const k = [cle, repX, repY, decalX, decalY].join("|");
  if (!TEX_PHOTO[k]) {
    const t = new THREE.TextureLoader().load(IMAGES[cle]);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repX, repY);
    t.offset.set(decalX, decalY);
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    TEX_PHOTO[k] = t;
  }
  return TEX_PHOTO[k];
}
// Matériau à partir d'une photo, ou couleur de repli si les photos sont coupées
function matPhoto(cle, couleur, rep = [1, 1], dec = [0, 0]) {
  const t = photoTex(cle, rep[0], rep[1], dec[0], dec[1]);
  return new THREE.MeshStandardMaterial({ map: t, color: t ? 0xffffff : couleur, roughness: 0.6 });
}
// Texture répétée à partir d'une texture déjà dessinée (cache partagé avec la rue)
function texRepetee(cle, w, h, dessin, rx, ry) {
  const t = texture(cle, w, h, dessin).clone();
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.needsUpdate = true;
  return t;
}

// Immeuble bloquant : boîte aux façades dessinées ; une ou plusieurs faces peuvent porter une photo
// (index des faces : 0 +x, 1 -x, 2 +y, 3 -y, 4 +z, 5 -z)
function villeImmeuble(g, obstacles, x0, x1, z0, z1, h, base, graine, photo = null) {
  const w = x1 - x0, d = z1 - z0;
  // Façade unie : une couleur, sans fenêtres dessinées
  const mur = new THREE.MeshStandardMaterial({ color: base, roughness: 0.85 });
  const mats = [mur, mur, mur, mur, mur, mur];
  if (photo && photo.tex) photo.faces.forEach((i) => { mats[i] = new THREE.MeshStandardMaterial({ map: photo.tex, roughness: 0.6 }); });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats);
  m.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2);
  m.receiveShadow = true;
  g.add(m);
  boite(w + 0.3, 0.3, d + 0.3, matStd(0x1c1c20), (x0 + x1) / 2, h + 0.15, (z0 + z1) / 2, g);
  obstacles.push({ x0, x1, z0, z1, h });
  // Fenêtres sur les quatre façades : elles s'allument au fil des logos trouvés à la roulette
  const colonnes = Math.min(6, Math.max(1, Math.floor(w / 2.4))), lignes = Math.min(6, Math.max(1, Math.floor((h - 3) / 3)));
  const fenetre = (x, y, z, ry) => {
    const mat = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(1, 1, 1));
    FENETRES_VILLE.push({ m: mat, seuil: Math.random() });
  };
  for (let i = 0; i < colonnes; i++) for (let j = 0; j < lignes; j++) {
    const y = 2.6 + j * 3, u = (i + 0.5) * w / colonnes, v = (i + 0.5) * d / colonnes;
    fenetre(x0 + u, y, z1 + 0.04, 0); fenetre(x0 + u, y, z0 - 0.04, Math.PI);
    fenetre(x1 + 0.04, y, z0 + v, Math.PI / 2); fenetre(x0 - 0.04, y, z0 + v, -Math.PI / 2);
  }
  return m;
}

// Voiture (joueur et trafic) : long axe sur z, comme dans la version « ville »
function faireVoiture(col) {
  const g = new THREE.Group();
  const carro = new THREE.MeshStandardMaterial({ color: col, roughness: 0.4, metalness: 0.2 });
  const vitre = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.1, metalness: 0.5 });
  const noir = new THREE.MeshStandardMaterial({ color: 0x111111 });
  const corps = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.7, 4.2), carro);
  corps.position.y = 0.6;
  const habitacle = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 2.1), vitre);
  habitacle.position.set(0, 1.2, -0.2);
  g.add(corps, habitacle);
  for (const [x, z] of [[-0.95, 1.3], [0.95, 1.3], [-0.95, -1.3], [0.95, -1.3]]) {
    const roue = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 14), noir);
    roue.rotation.z = Math.PI / 2;
    roue.position.set(x, 0.42, z);
    g.add(roue);
  }
  return g;
}
function tuyau(a, b, r, mat) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, dir.length(), 8), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return m;
}
// Cycliste assis sur la selle (coordonnées du vélo, avant du vélo = +z)
function modeleCycliste(g) {
  const r = new THREE.Group(); g.add(r);
  const tenue = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.7 });
  const pantalon = new THREE.MeshStandardMaterial({ color: 0x1f2430, roughness: 0.8 });
  const peau = new THREE.MeshStandardMaterial({ color: 0xd9a77c, roughness: 0.7 });
  const casque = new THREE.MeshStandardMaterial({ color: 0xf4f4f8, roughness: 0.4 });
  const chaussure = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.6 });
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const HANCHE = V(0, 1.85, -0.45), EPAULE = V(0, 2.4, 0.32), TETE = V(0, 2.78, 0.5);
  r.add(tuyau(HANCHE, EPAULE, 0.24, tenue));                       // buste penché vers l'avant
  const tete = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), peau); tete.position.copy(TETE); r.add(tete);
  const cas = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 10), casque); cas.position.copy(TETE).add(V(0, 0.03, -0.02)); cas.scale.set(1, 0.85, 1); r.add(cas);
  [-0.2, 0.2].forEach((x) => {                                      // bras jusqu'au guidon
    r.add(tuyau(EPAULE.clone().add(V(x, 0, 0)), V(x * 0.9, 1.72, 0.9), 0.07, tenue));
  });
  [-1, 1].forEach((s) => {                                          // jambes : hanche, genou, pied sur la pédale
    const hanche = HANCHE.clone().add(V(s * 0.12, 0, 0));
    const pied = V(s * 0.16, 0.8, -0.1);
    const milieu = hanche.clone().add(pied).multiplyScalar(0.5);
    const dir = pied.clone().sub(hanche);
    const off = Math.sqrt(Math.max(0.01, 0.75 * 0.75 - (dir.length() / 2) ** 2));
    const genou = milieu.clone().add(V(0, 0, off));
    r.add(tuyau(hanche, genou, 0.12, pantalon));
    r.add(tuyau(genou, pied, 0.09, pantalon));
    const soulier = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.3), chaussure);
    soulier.position.copy(pied).add(V(0, -0.02, 0.08)); r.add(soulier);
  });
  r.userData = { casque: cas };   // la couleur du casque est choisie avant de monter (equipement.js)
  return r;
}
function modeleVelo(gExt, couleur, avecCycliste = false) {
  // Échelle : le vélo a la taille d'un vélo réel par rapport au visiteur
  const g = new THREE.Group(); g.scale.setScalar(0.6); gExt.add(g);
  // Vélo gravel : cadre en tubes, roues à rayons, fourche, guidon, selle, pédalier
  const cadre = new THREE.MeshStandardMaterial({ color: couleur, metalness: 0.35, roughness: 0.35 });
  const pneu = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.85 });
  const jante = new THREE.MeshStandardMaterial({ color: 0xc9ced6, metalness: 0.8, roughness: 0.25 });
  const rayon = new THREE.MeshStandardMaterial({ color: 0xdfe3ea, metalness: 0.9, roughness: 0.2 });
  const noir = new THREE.MeshStandardMaterial({ color: 0x15171b, roughness: 0.5 });
  const RR = 0.72, YR = 0.8;                       // rayon de la roue, hauteur de l'axe
  const roues = [-1.1, 1.1].map((z) => {
    const r = new THREE.Group(); r.position.set(0, YR, z); g.add(r);
    const tour = new THREE.Mesh(new THREE.TorusGeometry(RR + 0.04, 0.065, 10, 40), pneu); tour.rotation.y = Math.PI / 2; r.add(tour);
    const llanta = new THREE.Mesh(new THREE.TorusGeometry(RR, 0.018, 6, 40), jante); llanta.rotation.y = Math.PI / 2; r.add(llanta);
    for (let k = 0; k < 16; k++) {                 // rayons : deux par angle, croisés
      const a = (k / 16) * Math.PI * 2 + (k % 2 ? 0.12 : 0);
      r.add(tuyau(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, Math.cos(a) * RR, Math.sin(a) * RR), 0.008, rayon));
    }
    const moyeu = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 12), jante); moyeu.rotation.z = Math.PI / 2; r.add(moyeu);
    return r;
  });
  const BB = new THREE.Vector3(0, YR, -0.1);       // pédalier
  const S = new THREE.Vector3(0, 1.58, -0.42);     // tube de selle
  const H = new THREE.Vector3(0, 1.5, 0.78);       // tube de direction
  const R = new THREE.Vector3(0, YR, -1.1);        // axe arrière
  const F = new THREE.Vector3(0, YR, 1.1);         // axe avant
  const T = new THREE.Vector3(0, 1.62, 0.7);       // haut du tube de selle sous la potence
  const tubes = [
    [BB, S, 0.045], [BB, H, 0.05], [S, H, 0.04],   // tube de selle, tube diagonal, tube supérieur
    [BB, R, 0.035], [S, R, 0.03],                  // haubans de chaîne et de selle
    [H, F, 0.04], [H.clone().add(new THREE.Vector3(0, -0.02, 0)), F.clone().add(new THREE.Vector3(0, 0.02, 0)), 0.035],   // fourche
  ];
  tubes.forEach(([a, b, r]) => g.add(tuyau(a, b, r, cadre)));
  // Potence, guidon « cintre de gravel » (en trois segments)
  const potence = new THREE.Vector3(0, 1.72, 0.78);
  g.add(tuyau(H, potence, 0.04, noir));
  const guidon = [potence, new THREE.Vector3(0, 1.76, 0.95), new THREE.Vector3(0, 1.66, 1.02), new THREE.Vector3(0, 1.52, 0.98)];
  for (let i = 0; i < guidon.length - 1; i++) g.add(tuyau(guidon[i], guidon[i + 1], 0.02, noir));
  // Selle et tige de selle
  g.add(tuyau(S, new THREE.Vector3(0, 1.8, -0.5), 0.02, jante));
  const selle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.36), noir);
  selle.position.set(0, 1.84, -0.52); g.add(selle);
  // Pédalier : plateau, manivelles, pédales
  const plateau = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.012, 30), jante);
  plateau.rotation.z = Math.PI / 2; plateau.position.set(0.07, YR, -0.1); g.add(plateau);
  [-1, 1].forEach((sx) => {
    const manivelle = tuyau(new THREE.Vector3(sx * 0.1, YR, -0.1), new THREE.Vector3(sx * 0.1, YR - 0.17 * sx, -0.1 + 0.07 * sx), 0.018, jante);
    g.add(manivelle);
  });
  // Chaîne : boucle sombre entre plateau et pignon arrière
  g.add(tuyau(new THREE.Vector3(0.07, YR - 0.19, -0.1), new THREE.Vector3(0.05, YR - 0.19, R.z), 0.012, noir));
  g.add(tuyau(new THREE.Vector3(0.07, YR + 0.19, -0.1), new THREE.Vector3(0.05, YR + 0.19, R.z), 0.012, noir));
  if (avecCycliste) {
    const cycliste = modeleCycliste(g);
    cycliste.visible = false;                         // visible seulement quand on roule
    g.userData.cycliste = cycliste;
  }
  return g;
}
function modeleChaussettes(g, couleur) {
  const mat = new THREE.MeshStandardMaterial({ map: motifNoelTex(), roughness: 0.9 });
  const blanc = new THREE.MeshStandardMaterial({ color: 0xf4f4f8, roughness: 0.6 });
  const tige = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.4, 1.8, 18), mat);
  tige.position.set(0, 1.5, 0);
  const pied = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.42, 1.1), mat);
  pied.position.set(0.1, 0.5, 0.35);
  const bande = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.22, 18), blanc);
  bande.position.set(0, 2.3, 0);
  g.add(tige, pied, bande);
}

// Mini-carte : la ville vue de dessus, avec les véhicules et le joueur
function dessinerCarte(cv, obstacles, engins, trafic, joueurPos) {
  const c = cv.getContext("2d");
  const W = cv.width, H = cv.height;
  // Carte centrée sur le casino : 1,375 px par mètre, le casino au milieu, la ville autour
  const K = 1.375, CX = 0, CZ = -9.5;
  const PX = (x) => (x - CX) * K + W / 2, PZ = (z) => (z - CZ) * K + H / 2;
  const R = (x0, x1, z0, z1) => c.fillRect(PX(x0), PZ(z0), (x1 - x0) * K, (z1 - z0) * K);
  const rond = (x, z, r) => { c.beginPath(); c.arc(PX(x), PZ(z), r, 0, Math.PI * 2); c.fill(); };
  c.clearRect(0, 0, W, H);
  c.fillStyle = "rgba(8,12,20,.9)"; c.fillRect(0, 0, W, H);
  c.fillStyle = "#1e2433";
  R(-110, 110, 0, 9);                                   // avenue
  R(-106, 106, 36, 44); R(-106, 106, 76, 84);           // boulevard
  R(-106, -98, 36, 84); R(98, 106, 36, 84);
  R(-41, -31, 19, 36); R(38.8, 46, 19, 36);             // rues transversales
  c.fillStyle = "#4a536b";
  for (const o of obstacles) if (o.h < 99 && !o.mobile) R(o.x0, o.x1, o.z0, o.z1);
  c.fillStyle = "#ffd166"; R(-9, 9, -14.3, -6.3);      // casino
  c.strokeStyle = "rgba(255,209,102,.35)"; c.lineWidth = 1; c.beginPath(); c.arc(PX(0), PZ(-10.3), 30 * K, 0, Math.PI * 2); c.stroke();
  c.fillStyle = "#4cc9f0"; R(25.2, 38.8, 19, 27);      // Décathlon
  c.fillStyle = "#ffc857"; for (const t of trafic) rond(t.m.position.x, t.m.position.z, 2.4);
  c.fillStyle = "#ff5d73"; rond(engins.voiture.x, engins.voiture.z, 3);
  c.fillStyle = "#7bd389"; rond(engins.velo.x, engins.velo.z, 2.6);
  c.fillStyle = "#ffffff"; rond(joueurPos.x, joueurPos.z, 3.6);
  c.strokeStyle = "#ffffff"; c.lineWidth = 1.5; c.beginPath();
  c.moveTo(PX(joueurPos.x), PZ(joueurPos.z));
  c.lineTo(PX(joueurPos.x + Math.sin(joueurPos.ang) * 6), PZ(joueurPos.z + Math.cos(joueurPos.ang) * 6));
  c.stroke();
}

// Objets qui bougent : leur boîte de collision suit le véhicule (désactivée quand on le conduit)
function majBoite(e, conduitCourant) {
  const b = e.box;
  if (conduitCourant === e) { b.x0 = b.x1 = b.z0 = b.z1 = 1e6; return; }
  const along = Math.abs(Math.sin(e.ang)) > 0.5;
  const hx = along ? e.hl : e.hw, hz = along ? e.hw : e.hl;
  b.x0 = e.x - hx; b.x1 = e.x + hx; b.z0 = e.z - hz; b.z1 = e.z + hz;
}

/* ---------- La ville : construite à chaque entrée dans la rue ---------- */
function ajouterVille(g, obstacles) {
  FENETRES_VILLE = []; LAMPES_VILLE = [];
  const matTrottoir = new THREE.MeshStandardMaterial({ map: texRepetee("trottoir", 512, 512, dessinerTrottoir, 20, 6), roughness: 0.7, metalness: 0.1 });
  const matAsphalte = new THREE.MeshStandardMaterial({ map: texRepetee("asphalte", 1024, 1024, dessinerAsphalte, 6, 6), roughness: 0.3, metalness: 0.3 });
  const matMarque = matStd(0xe8e4d8, { roughness: 0.6 });
  const matAcier = matStd(0x5b6470, { metalness: 0.6, roughness: 0.4 });
  const matBleu = matStd(0x0082c3, { roughness: 0.5 });
  const matBlanc = matStd(0xf4f4f8, { roughness: 0.5 });

  // Sol : plan de base du sud, chaussées au-dessus, marquages sur le boulevard
  const plan = (x0, x1, z0, z1, mat, y) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat);
    m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.receiveShadow = true;
    g.add(m); return m;
  };
  plan(-110, 110, 19, 110, matTrottoir, 0);
  plan(-106, 106, 36, 44, matAsphalte, 0.01); plan(-106, 106, 76, 84, matAsphalte, 0.01);
  plan(-106, -98, 36, 84, matAsphalte, 0.01); plan(98, 106, 36, 84, matAsphalte, 0.01);
  plan(-41, -31, 19, 36, matAsphalte, 0.01); plan(38.8, 46, 19, 36, matAsphalte, 0.01);
  for (let x = -100; x <= 100; x += 8) { boite(4, 0.012, 0.2, matMarque, x, 0.02, 40, g); boite(4, 0.012, 0.2, matMarque, x, 0.02, 80, g); }

  // Limites de la ville : murs invisibles (au nord, derrière le casino, et sur les côtés)
  obstacles.push({ x0: -130, x1: 130, z0: -36, z1: -5.65, h: 99 });
  obstacles.push({ x0: -130, x1: -110, z0: -36, z1: 130, h: 99 });
  obstacles.push({ x0: 110, x1: 130, z0: -36, z1: 130, h: 99 });
  obstacles.push({ x0: -130, x1: 130, z0: 96, z1: 130, h: 99 });

  // Rangée sud de l'avenue (la rue en a déjà quatre) : îlots à l'ouest et à l'est
  let k = 0;
  for (let x0 = -110; x0 + 13 <= -41; x0 += 14) villeImmeuble(g, obstacles, x0, x0 + 13, 19, 27, 13 + rand() * 7, "#2b2d38", 60 + k++);
  for (let x0 = 46; x0 + 12 <= 110; x0 += 13) villeImmeuble(g, obstacles, x0, x0 + 12, 19, 27, 12 + rand() * 9, "#312d36", 60 + k++);
  // Deuxième rang, entre la rangée sud et le boulevard
  villeImmeuble(g, obstacles, -110, -42, 27, 36, 16, "#2a2a36", 70);
  villeImmeuble(g, obstacles, -30, 38, 27, 36, 14, "#33302e", 71);
  villeImmeuble(g, obstacles, 46, 110, 27, 36, 15, "#2c3340", 72);
  // Îlots à l'intérieur du boulevard ; la tour et le musée portent des photos
  villeImmeuble(g, obstacles, 60, 76, 50, 66, 36, "#3a3f55", 80, { faces: [0, 1, 4, 5], tex: photoTex("tour", 0.56, 1, 0.22, 0) });
  villeImmeuble(g, obstacles, -30, 24, 50, 70, 12, "#2d2b3a", 81, { faces: [5], tex: photoTex("casino", 1, 0.6, 0, 0.2) });
  villeImmeuble(g, obstacles, -92, -52, 48, 72, 18, "#2a2e3c", 82);
  villeImmeuble(g, obstacles, 34, 52, 50, 72, 14, "#33302e", 83);
  villeImmeuble(g, obstacles, 82, 96, 48, 72, 20, "#2c3340", 84);

  // Stand Décathlon : façade bleue sur l'avenue, enseigne, photos du vélo et des chaussettes
  boite(13.6, 6.5, 8, matBleu, 32, 3.25, 23, g);
  boite(14, 0.4, 8.4, matBlanc, 32, 6.7, 23, g);
  obstacles.push({ x0: 25.2, x1: 38.8, z0: 19, z1: 27, h: 6.5 });
  const enseigne = panneau(logoTex(LOGO_DECATHLON, "#0082c3"), 3.2, 2.0, { basic: true });
  enseigne.position.set(32, 5.6, 18.9); enseigne.rotation.y = Math.PI; g.add(enseigne);
  const vitrine = (cle, w, h, x, y) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), matPhoto(cle, 0x9aa6b8));
    m.position.set(x, y, 18.94); m.rotation.y = Math.PI; g.add(m);
  };
  vitrine("gravel", 4.2, 4.2, 28.5, 2.6);
  vitrine("chaussettes", 3.2, 3.6, 36.2, 2.5);

  // Socles des fiches : un objet sur un socle, une fiche à ouvrir avec E
  const matSocle = matStd(0xf4f4f8, { roughness: 0.5 });
  ARTEFACTS.forEach((a) => {
    const grp = new THREE.Group();
    const socle = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.0, 0.6, 32), matSocle);
    socle.position.y = 0.3;
    const anneau = new THREE.Mesh(new THREE.RingGeometry(1.9, 2.2, 36), new THREE.MeshBasicMaterial({ color: a.couleur, side: THREE.DoubleSide }));
    anneau.rotation.x = -Math.PI / 2; anneau.position.y = 0.62;
    const objet = new THREE.Group(); objet.position.y = 0.6;
    if (a.produit === "chaussettes") modeleChaussettes(objet, a.couleur); else modeleVelo(objet, a.couleur);
    grp.add(socle, anneau, objet);
    grp.position.set(a.x, 0, a.z);
    g.add(grp);
    obstacles.push({ x0: a.x - 2, x1: a.x + 2, z0: a.z - 2, z1: a.z + 2, h: 1.2 });
  });

  // Stand Red Bull sur le trottoir, à côté du Décathlon : on boit une canette pour courir vite 7 secondes
  const RB = STAND_REDBULL;
  const matRouge = matStd(0xd7141a, { roughness: 0.5 }), matBlancStand = matStd(0xf4f4f8, { roughness: 0.4 });
  const comptoir = boite(2.6, 1.0, 1.5, matRouge, RB.x, 0.5, RB.z, g);
  comptoir.castShadow = true;
  boite(2.7, 0.1, 1.6, matBlancStand, RB.x, 1.05, RB.z, g);
  boite(2.6, 2.3, 0.15, matRouge, RB.x, 2.15, RB.z + 0.75, g);
  boite(2.8, 0.12, 1.2, matBlancStand, RB.x, 3.35, RB.z + 0.2, g);
  const logoRB = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.2), new THREE.MeshBasicMaterial({ map: logoTex(LOGO_REDBULL, "#ffffff") }));
  logoRB.position.set(RB.x, 2.1, RB.z + 0.66); logoRB.rotation.y = Math.PI; g.add(logoRB);
  const slogan = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.42), new THREE.MeshBasicMaterial({ map: texture("slogan-redbull", 512, 86, (c, w, h) => {
    c.fillStyle = "#ffc400"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#1b1b3a"; c.font = "800 40px system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText("Red Bull donne des ailes", w / 2, h / 2 + 2);
  }) }));
  slogan.position.set(RB.x, 2.95, RB.z + 0.66); slogan.rotation.y = Math.PI; g.add(slogan);
  // Canettes posées sur le comptoir
  [-0.6, 0, 0.6].forEach((dx) => {
    const canette = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.36, 16), matStd(0x1d3a8a, { metalness: 0.6, roughness: 0.3 }));
    canette.position.set(RB.x + dx, 1.28, RB.z - 0.25); g.add(canette);
  });
  obstacles.push({ x0: RB.x - 1.35, x1: RB.x + 1.35, z0: RB.z - 0.8, z1: RB.z + 0.8, h: 1.2 });

  // Panneau publicitaire sur le trottoir nord, avec la photo de la route
  [-52.8, -51.2].forEach((x) => boite(0.18, 5.4, 0.18, matAcier, x, 2.7, -3.9, g));
  const pub = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.4), matPhoto("route", 0x9aa6b8));
  pub.position.set(-52, 5.8, -3.85); g.add(pub);
  boite(6.2, 0.2, 0.3, matAcier, -52, 7.6, -3.85, g);
  obstacles.push({ x0: -52.6, x1: -51.4, z0: -4.2, z1: -3.6, h: 5.4 });

  // Lampadaires du trottoir sud (poteau bloquant, halo lumineux)
  for (let x = -96; x <= 96; x += 24) {
    const poteau = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 5, 10), matAcier);
    poteau.position.set(x, 2.5, 16.5); poteau.castShadow = true; g.add(poteau);
    const ampoule = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), lumineux(0xffe2b0));
    ampoule.position.set(x, 4.9, 16.5); g.add(ampoule);
    const h = halo(0xffd9a0, 2.4, 0.5); h.position.copy(ampoule.position); g.add(h);
    LAMPES_VILLE.push(h);
    obstacles.push({ x0: x - 0.2, x1: x + 0.2, z0: 16.3, z1: 16.7, h: 5 });
  }

  // Vélo en libre-service : une station à côté du stand Red Bull. On le prend, on le rend en descendant.
  const STATION = { x: 9.5, z: 13.8 };
  const matStation = matStd(0x3643ba, { roughness: 0.5 });
  boite(2.7, 0.02, 1.7, matStation, STATION.x, 0.01, STATION.z, g);
  const bornePlaque = panneau(texture("panneau-libre-service", 512, 150, (c, w, h) => {
    c.fillStyle = "#3643ba"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#ffffff"; c.font = "800 44px system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText("Vélo en libre-service", w / 2, h / 2 + 2);
  }), 2.2, 0.64, { basic: true });
  bornePlaque.position.set(STATION.x + 1.5, 1.9, STATION.z - 0.9); bornePlaque.rotation.y = Math.PI; g.add(bornePlaque);
  boite(0.1, 2.0, 0.1, matAcier, STATION.x + 1.5, 1.0, STATION.z - 0.95, g);
  const veloLS = { mesh: new THREE.Group(), x: STATION.x, z: STATION.z, ang: Math.PI / 2, v: 0, param: PARAM_VELO, hl: 1.1, hw: 0.4, box: { x0: 0, x1: 0, z0: 0, z1: 0, h: 1.0, mobile: true }, estVelo: true, station: true };
  const modeleLS = modeleVelo(veloLS.mesh, 0x3643ba, true);
  veloLS.cycliste = modeleLS.userData.cycliste;
  veloLS.cycliste.visible = false;
  veloLS.acc = ajouterAccessoiresVelo(modeleLS);
  veloLS.lampe = ajouterLampe(modeleLS, veloLS.mesh);
  g.add(veloLS.mesh); obstacles.push(veloLS.box);
  VILLE.veloLS = veloLS;                               // accès pour les tests

  // Panneaux directionnels au carrefour : Red Bull, Décathlon, chaussettes (distances depuis le carrefour)
  const CARREFOUR = { x: 6.5, z: 14.5 };
  const metres = (p) => Math.round(Math.hypot(p.x - CARREFOUR.x, p.z - CARREFOUR.z));
  boite(0.14, 3.6, 0.14, matAcier, CARREFOUR.x, 1.8, CARREFOUR.z, g);
  [
    { cle: "sig-redbull", texte: "Red Bull · " + metres(STAND_REDBULL) + " m", fond: "#d7141a", encre: "#ffffff" },
    { cle: "sig-decathlon", texte: "Décathlon · " + metres({ x: 32, z: 19 }) + " m", fond: "#0082c3", encre: "#ffffff" },
    { cle: "sig-chaussettes", texte: "Chaussettes · " + metres(ARTEFACTS[1]) + " m", fond: "#ffc857", encre: "#1b1b3a" }
  ].forEach((sig, i) => {
    // Une planche par face : la flèche pointe vers l'est (les stands) pour un promeneur placé au nord comme au sud
    [{ face: "nord", rot: Math.PI, dz: -0.1, fleche: "←" }, { face: "sud", rot: 0, dz: 0.1, fleche: "→" }].forEach((cote) => {
      const tex = texture(sig.cle + "-" + cote.face, 512, 110, (c, w, h) => {
        c.fillStyle = sig.fond; c.fillRect(0, 0, w, h);
        c.fillStyle = sig.encre; c.font = "800 44px system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(cote.fleche + " " + sig.texte, w / 2, h / 2 + 2);
      });
      const planche = panneau(tex, 3.0, 0.65, { basic: true });
      planche.position.set(CARREFOUR.x, 2.5 - i * 0.75, CARREFOUR.z + cote.dz);
      planche.rotation.y = cote.rot; g.add(planche);
    });
  });

  // Véhicules : une voiture garée et un vélo d'essai sur le trottoir nord
  const engins = {
    voiture: { mesh: faireVoiture(0xe11d48), x: -84, z: -2.8, ang: Math.PI / 2, v: 0, param: PARAM_VOITURE, hl: 2.1, hw: 0.95, box: { x0: 0, x1: 0, z0: 0, z1: 0, h: 1.4, mobile: true } },
    velo: { mesh: new THREE.Group(), x: -70, z: -2.8, ang: Math.PI / 2, v: 0, param: PARAM_VELO, hl: 1.1, hw: 0.4, box: { x0: 0, x1: 0, z0: 0, z1: 0, h: 1.0, mobile: true }, estVelo: true }
  };
  const veloModele = modeleVelo(engins.velo.mesh, 0x7bd389, true);
  engins.velo.cycliste = veloModele.userData.cycliste;
  engins.velo.acc = ajouterAccessoiresVelo(veloModele);      // siège enfant ou remorque (equipement.js)
  engins.velo.lampe = ajouterLampe(veloModele, engins.velo.mesh);
  for (const e of [engins.voiture, engins.velo]) { g.add(e.mesh); obstacles.push(e.box); }
  const voiture = engins.voiture, velo = engins.velo;
  VILLE.velo = velo;                                   // accès pour les tests et le débogage
  VILLE.estConduit = () => conduit !== null;
  let conduit = null;   // véhicule conduit (ou null : à pied)

  function monter(e) {
    if (conduit || capsuleEstOuverte()) return;
    if (e.estVelo) appliquerEquipement(e);
    conduit = e;
    e.v = 0;
    joueurMesh.visible = false;
    if (e.cycliste) e.cycliste.visible = true;      // le cycliste est assis sur la selle du vélo
    say(e.estVelo ? "Vélo : ZQSD ou flèches. E pour descendre." : "Au volant : ZQSD ou flèches. E pour descendre.", 3600);
  }
  function descendre() {
    const e = conduit;
    if (!e) return;
    conduit = null;
    e.v = 0;
    if (e.cycliste) e.cycliste.visible = false;
    if (e.estVelo && e.lampe.on) { e.lampe.on = false; e.lampe.spot.intensity = 0; e.lampe.halo.material.opacity = 0; e.lampe.ampoule.material.color.setHex(0x555555); }
    // Vélo de la station : il retourne à sa place
    if (e.station) { e.x = STATION.x; e.z = STATION.z; e.ang = Math.PI / 2; e.mesh.position.set(e.x, 0, e.z); e.mesh.rotation.y = e.ang; }
    // On descend sur le côté, à la première place libre ; sinon sur place
    const s = Math.sin(e.ang), c = Math.cos(e.ang);
    const place = [[c * 2.2, -s * 2.2], [-c * 2.2, s * 2.2], [-s * 2.2, -c * 2.2], [s * 2.2, c * 2.2]]
      .map(([dx, dz]) => ({ x: e.x + dx, z: e.z + dz }))
      .find((p) => libre(p.x, p.z, 0.4)) || { x: e.x, z: e.z };
    joueur.x = place.x; joueur.z = place.z;
    joueur.ang = e.ang;
    joueurMesh.visible = true;
    say(e.station ? "Vélo rendu à la station." : e.estVelo ? "Vélo garé. Vous pouvez le reprendre quand vous voulez." : "Véhicule garé.", 2600);
  }
  // Conduite : même physique que la version « ville » (accélération, freinage, virage à vitesse)
  function conduire(dt) {
    const e = conduit, p = e.param;
    // Flèche gauche : le véhicule tourne vers la gauche de l'écran (angle croissant, caméra derrière)
    const ax = (tient(ENTREES.gauche) ? 1 : 0) - (tient(ENTREES.droite) ? 1 : 0);
    const ay = (tient(ENTREES.avant) ? 1 : 0) - (tient(ENTREES.arriere) ? 1 : 0);
    const acc = ay > 0 ? p.acc : ay < 0 ? -p.frein : 0;
    e.v += acc * dt;
    e.v -= e.v * 0.6 * dt;
    e.v = Math.max(p.recul, Math.min(p.vmax, e.v));
    if (Math.abs(e.v) > 0.05) e.ang += ax * (p.tourne + p.tourneV * Math.abs(e.v)) * dt * Math.sign(e.v);
    const nx = e.x + Math.sin(e.ang) * e.v * dt, nz = e.z + Math.cos(e.ang) * e.v * dt;
    if (libre(nx, nz, p.rayon)) { e.x = nx; e.z = nz; } else e.v *= -0.25;
    e.mesh.position.set(e.x, 0, e.z);
    e.mesh.rotation.y = e.ang;
    joueur.x = e.x; joueur.z = e.z; joueur.ang = e.ang;
    joueur.avance = ay !== 0;
    joueur.marche = Math.abs(e.v) > 0.5;
    if (e.estVelo) {
      joueurMesh.position.set(e.x, 0, e.z);
      joueurMesh.rotation.y = e.ang;
      animerPas(joueurMesh, joueur.marche, performance.now() / 1000, Math.abs(e.v), dt);
    }
  }

  // Trafic du boulevard : voitures qui tournent sur l'anneau
  const trafic = [[0, 7, 0xf59e0b], [120, 9, 0x22d3ee], [250, 6, 0xf43f5e], [360, 8, 0x84cc16]].map(([s, v, col]) => {
    const m = faireVoiture(col);
    g.add(m);
    const box = { x0: 0, x1: 0, z0: 0, z1: 0, h: 1.4, mobile: true };
    obstacles.push(box);
    return { s, v, m, box, hl: 2.1, hw: 0.95, ang: 0 };
  });

  // Passants sur le trottoir sud (aller-retour)
  const passants = [
    { a: [-100, 10.5], b: [20, 10.5], c: { veste: 0xf59e0b, pant: 0x1f2630 }, d: 0 },
    { a: [42, 10.5], b: [100, 10.5], c: { veste: 0x22c55e, pant: 0x2a2f3a }, d: 6 },
    { a: [-60, 10.5], b: [-20, 10.5], c: { veste: 0xe879f9, pant: 0x1f2630 }, d: 11 }
  ].map((p) => { const m = visiteur3D(p.c); g.add(m); return { ...p, m }; });

  // Depuis une fiche (« Tester la chaussette » ou « Rouler » pour le vélo) : le vélo est amené à côté, puis on monte
  VILLE.amenerVelo = () => {
    if (conduit) return;
    for (const [dx, dz] of [[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]]) {
      if (libre(joueur.x + dx, joueur.z + dz, 0.6)) {
        velo.x = joueur.x + dx; velo.z = joueur.z + dz; velo.ang = joueur.ang;
        ouvrirEquipement(() => monter(velo));
        return;
      }
    }
    say("Pas de place pour le vélo ici.", 2600);
  };

  function boireRedBull() {
    activerBuff("redbull");
    say("Red Bull donne des ailes : course ×1,8 pendant 7 secondes.", 3200);
  }
  let dernierCarte = -1;
  const cvCarte = $("minimap");

  // Fenêtres allumées (une seule géométrie pour toutes) et lumière chaude qui monte avec les logos
  const fenetres = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.5, 0.7), new THREE.MeshBasicMaterial({ color: 0xffd58a }), Math.max(1, FENETRES_VILLE.length));
  fenetres.frustumCulled = false;
  FENETRES_VILLE.forEach((f, i) => fenetres.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0)));
  g.add(fenetres);
  const lumVille = new THREE.HemisphereLight(0xffe2b8, 0x1a1414, 0);
  g.add(lumVille);
  const MASQUE = new THREE.Matrix4().makeScale(0, 0, 0);
  let fractionAffichee = -1;
  function majLumieresVille() {
    const f = fractionVille();
    if (f === fractionAffichee) return;
    fractionAffichee = f;
    FENETRES_VILLE.forEach((win, i) => fenetres.setMatrixAt(i, win.seuil < f ? win.m : MASQUE));
    fenetres.instanceMatrix.needsUpdate = true;
    lumVille.intensity = 0.8 * f;
    LAMPES_VILLE.forEach((h) => { h.material.opacity = 0.5 + 0.4 * f; });
  }
  majLumieresVille();

  return {
    proche() {
      if (conduit) return { label: conduit === velo ? "Descendre du vélo" : "Descendre de la voiture", agir: descendre };
      if (villeDist(joueur, STAND_REDBULL) < 3.2) return { label: "Boire une Red Bull (course rapide 7 s)", agir: boireRedBull };
      for (const a of ARTEFACTS) {
        if (villeDist(joueur, a) < 3) return { label: "Ouvrir la fiche : " + a.nom, agir: () => ouvrirFicheDecathlon(a.produit) };
      }
      if (villeDist(joueur, veloLS) < 2.2) return { label: "Prendre le vélo en libre-service (casque obligatoire)", agir: () => ouvrirEquipement(() => monter(veloLS)) };
      if (villeDist(joueur, velo) < 2.2) return { label: "Monter sur le vélo d'essai (casque obligatoire)", agir: () => ouvrirEquipement(() => monter(velo)) };
      if (villeDist(joueur, voiture) < 3.2) return { label: "Monter dans la voiture", agir: () => monter(voiture) };
      return null;
    },
    enEngin: () => conduit !== null,
    // L : lampe, B : sonnette (pendant la conduite du vélo seulement)
    touche(k) {
      if (!conduit || !conduit.estVelo) return false;
      if (k === "l") { basculerLampe(conduit); return true; }
      if (k === "b") { sonnette(); return true; }
      return false;
    },
    // Échap ferme le choix d'équipement sans monter
    toucheModal(k) { if (estOuvertEquipement() && k === "escape") annulerEquipement(); },
    descendre,
    update(dt, t) {
      majLumieresVille();
      // Trafic : position sur l'anneau et boîte de collision
      for (const v of trafic) {
        v.s += v.v * dt;
        const p = anneauPos(v.s);
        v.x = p.x; v.z = p.z; v.ang = p.ang;
        v.m.position.set(p.x, 0, p.z);
        v.m.rotation.y = p.ang;
        majBoite(v, null);
      }
      // Passants
      for (const p of passants) {
        const dx = p.b[0] - p.a[0], dz = p.b[1] - p.a[1];
        const L = Math.hypot(dx, dz);
        p.d += dt * 1.4;
        const s = (p.d / L) % 2;
        const u = s < 1 ? s : 2 - s;
        const sens = s < 1 ? 1 : -1;
        p.m.position.set(p.a[0] + dx * u, 0, p.a[1] + dz * u);
        p.m.rotation.y = Math.atan2(dx * sens, dz * sens);
        animerPas(p.m, true, t, 1.4, dt);
      }
      // Véhicules garés ou conduits
      for (const e of [voiture, velo, veloLS]) {
        majBoite(e, conduit);
        if (conduit !== e) { e.mesh.position.set(e.x, 0, e.z); e.mesh.rotation.y = e.ang; }
      }
      if (conduit) {
        conduire(dt);
      } else {
        // À pied, on est poussé hors du trafic qui passe
        for (const v of trafic) {
          const ex = joueur.x - v.m.position.x, ez = joueur.z - v.m.position.z;
          const d = Math.hypot(ex, ez);
          if (d < 2.2 && d > 0.001) {
            const nx = joueur.x + ex / d * (2.2 - d), nz = joueur.z + ez / d * (2.2 - d);
            if (libre(nx, nz, 0.35)) { joueur.x = nx; joueur.z = nz; }
          }
        }
      }
      // Mini-carte : rafraîchie plusieurs fois par seconde
      if (cvCarte && t - dernierCarte > 0.12) {
        dernierCarte = t;
        dessinerCarte(cvCarte, obstacles, engins, trafic, joueur);
      }
    },
  };
}
