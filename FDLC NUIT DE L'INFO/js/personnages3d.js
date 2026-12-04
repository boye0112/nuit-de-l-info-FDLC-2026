/* ==========================================================
   PERSONNAGES 3D : le visiteur (veste bleue, badge doré),
   les figurants, le patron du casino (costume rouge) et le
   croupier (chemise blanche, gilet sombre, visière lumineuse).
   ========================================================== */
const matStd = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.05, ...o });

function membre(w, h, d, mat, x, y, z) {
  // Pivot en haut du membre pour pouvoir le balancer
  const pivot = new THREE.Group();
  pivot.position.set(x, y, z);
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.y = -h / 2;
  m.castShadow = true;
  pivot.add(m);
  return pivot;
}
// Membre arrondi (capsule) avec pivot en haut
function membreRond(r, long, mat, x, y, z) {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, z);
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.01, long - 2 * r), 6, 12), mat);
  m.position.y = -long / 2;
  m.castShadow = true;
  pivot.add(m);
  return pivot;
}

// Motif de Noël pour les chaussettes : fond rouge, flocons blancs, bande verte, étoiles dorées
function motifNoelTex() {
  return texture("motif-noel", 256, 256, (c, w, h) => {
    c.fillStyle = "#b3202a"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#1f7a3a"; c.fillRect(0, h * 0.62, w, h * 0.12);
    c.strokeStyle = "#ffffff"; c.lineWidth = 3;
    for (let y = 16; y < h; y += 52) for (let x = (y / 52) % 2 ? 0 : 26; x < w; x += 52) {
      c.beginPath();
      for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; c.moveTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); c.lineTo(x - Math.cos(a) * 9, y - Math.sin(a) * 9); }
      c.stroke();
    }
    c.fillStyle = "#ffc857";
    for (let i = 0; i < 6; i++) { const x = 20 + i * 42, y = 150 + (i % 2) * 22; c.beginPath(); c.arc(x, y, 5, 0, Math.PI * 2); c.fill(); }
  });
}

// Visiteur (et figurants avec d'autres couleurs). Le haut du corps est dans un groupe
// à part pour le faire rebondir pendant la marche.
function visiteur3D(c = {}) {
  const coul = { veste: 0x2f6db3, pant: 0x1f2630, peau: 0xe0b48a, chev: 0x2b1d14, chaussure: 0x15181d, badge: true, ...c };
  const g = new THREE.Group();
  const veste = matStd(coul.veste, { roughness: 0.65 }), peau = matStd(coul.peau, { roughness: 0.8 }), pant = matStd(coul.pant, { roughness: 0.9 });
  const haut = new THREE.Group(); g.add(haut);
  const corps = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.2, 0.68, 18), veste);
  corps.scale.z = 0.62; corps.position.y = 1.13; corps.castShadow = true;
  const epaules = new THREE.Mesh(new THREE.SphereGeometry(0.25, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), veste);
  epaules.scale.set(1.05, 0.45, 0.65); epaules.position.y = 1.46; epaules.castShadow = true;
  const col = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.02), matStd(0xf2f4f7));
  col.position.set(0, 1.36, 0.16); col.rotation.x = -0.12;
  const ceinture = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.05, 18), matStd(0x1a1d22, { metalness: 0.3 }));
  ceinture.scale.z = 0.62; ceinture.position.y = 0.81;
  const cou = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.12, 10), peau); cou.position.y = 1.53;
  const tete = new THREE.Mesh(new THREE.SphereGeometry(0.2, 22, 16), peau);
  tete.scale.set(0.95, 1.05, 1); tete.position.y = 1.72; tete.castShadow = true;
  const chev = new THREE.Mesh(new THREE.SphereGeometry(0.212, 22, 12, 0, Math.PI * 2, 0, Math.PI / 1.85), matStd(coul.chev, { roughness: 0.6 }));
  chev.position.set(0, 1.75, -0.02); chev.rotation.x = -0.25;
  const yeux = [-0.068, 0.068].map((x) => {
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), matStd(0x111827, { roughness: 0.2 }));
    o.position.set(x, 1.74, 0.18); return o;
  });
  const nez = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), peau); nez.position.set(0, 1.69, 0.2);
  haut.add(corps, epaules, col, ceinture, cou, tete, chev, ...yeux, nez);
  if (coul.badge) {
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.02), matStd(0xe8c56a, { metalness: 0.85, roughness: 0.25, emissive: 0x4a3810 }));
    badge.position.set(0.12, 1.3, 0.155); haut.add(badge);
  }
  // Jambes avec chaussures
  const jambe = (x) => {
    const j = membreRond(0.095, 0.8, pant, x, 0.82, 0);
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.09, 0.28), matStd(coul.chaussure, { roughness: 0.35, metalness: 0.2 }));
    ch.position.set(0, -0.78, 0.05); ch.castShadow = true; j.add(ch);
    return j;
  };
  const jg = jambe(-0.11), jd = jambe(0.11);
  const bras = (x) => {
    const b = membreRond(0.068, 0.62, veste, x, 1.42, 0);
    const main = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), peau); main.position.y = -0.68; b.add(main);
    return b;
  };
  const bg = bras(-0.31), bd = bras(0.31);
  bg.rotation.z = -0.06; bd.rotation.z = 0.06;
  haut.add(bg, bd);
  g.add(jg, jd);
  // Chaussettes de Noël : posées sur les chevilles, visibles seulement quand on les porte (voir majBuffs)
  const chaussettes = [jg, jd].map((jambeG) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.1, 0.32, 14), new THREE.MeshStandardMaterial({ map: motifNoelTex(), roughness: 0.9 }));
    c.position.y = -0.6; c.visible = false; jambeG.add(c);
    return c;
  });
  g.userData = { jg, jd, bg, bd, main: bd, haut, tete, phase: 0, chaussettes };
  return g;
}

// Marche : jambes et bras qui balancent selon la vitesse, léger rebond et inclinaison
function animerPas(g, marche, t, vitesse = 4.2, dt = 0.016) {
  const u = g.userData;
  const { jg, jd, bg, bd, haut } = u;
  const v = Math.min(1.4, vitesse / 5.5);
  if (marche) u.phase += dt * (4 + vitesse * 1.6);
  const a = marche ? Math.sin(u.phase) * (0.35 + 0.35 * v) : 0;
  const lisse = 1 - Math.exp(-dt * 14);
  jg.rotation.x += (a - jg.rotation.x) * lisse;
  jd.rotation.x += (-a - jd.rotation.x) * lisse;
  if (bg) { bg.rotation.x += (-a * 0.8 - bg.rotation.x) * lisse; bd.rotation.x += (a * 0.8 - bd.rotation.x) * lisse; }
  if (haut) {
    const rebond = marche ? Math.abs(Math.cos(u.phase)) * 0.045 * (0.6 + v) : Math.sin(t * 2) * 0.006;
    haut.position.y += (rebond - haut.position.y) * lisse;
    const pench = marche ? 0.05 + 0.08 * v : 0;
    haut.rotation.x += (pench - haut.rotation.x) * lisse;
  }
}

// Figurant qui joue à une machine : bras qui tire le levier de temps en temps
function animerJoueurMachine(g, t, decal) {
  const { bd, tete, haut } = g.userData;
  const cycle = (t + decal) % 6;
  const tire = cycle < 0.6 ? Math.sin((cycle / 0.6) * Math.PI) : 0;
  bd.rotation.x = -1.2 + tire * 0.9;
  g.userData.bg.rotation.x = -0.25;
  tete.rotation.y = Math.sin(t * 0.5 + decal) * 0.15;
  haut.position.y = Math.sin(t * 2 + decal) * 0.006;
}

// Le patron du casino (personnage original) : costume rouge à larges revers,
// chemise sombre, pochette et bagues dorées, cheveux gominés, bras croisés.
function patron3D() {
  const g = new THREE.Group();
  const costume = matStd(0xb32222, { roughness: 0.55 }), revers = matStd(0x8e1414, { roughness: 0.5 });
  const chemise = matStd(0x1b1420, { roughness: 0.6 }), peau = matStd(0xc98d68, { roughness: 0.75 });
  const or = matStd(0xd4af37, { metalness: 0.9, roughness: 0.25 });
  const haut = new THREE.Group(); g.add(haut);
  // Jambes et chaussures vernies
  [-0.12, 0.12].forEach((x) => {
    const j = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.66, 6, 12), costume);
    j.position.set(x, 0.47, 0); j.castShadow = true; g.add(j);
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.32), matStd(0x120c0c, { roughness: 0.15, metalness: 0.3 }));
    ch.position.set(x, 0.045, 0.06); g.add(ch);
  });
  const veste = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.25, 0.8, 20), costume);
  veste.scale.z = 0.62; veste.position.y = 1.2; veste.castShadow = true;
  const epaules = new THREE.Mesh(new THREE.SphereGeometry(0.31, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), costume);
  epaules.scale.set(1.08, 0.42, 0.66); epaules.position.y = 1.59;
  const plastron = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.42), chemise);
  plastron.position.set(0, 1.42, 0.193);
  const cravate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.015), matStd(0x3a0f14));
  cravate.position.set(0, 1.42, 0.2);
  const rev = [-1, 1].map((s) => {
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.48, 0.02), revers);
    r.position.set(s * 0.1, 1.4, 0.195); r.rotation.z = s * 0.38; return r;
  });
  const pochette = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.035, 0.02), matStd(0xf5c869, { metalness: 0.4, roughness: 0.4 }));
  pochette.position.set(0.17, 1.38, 0.2); pochette.rotation.z = -0.12;
  const boutons = [1.0, 0.9].map((y) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), or); b.position.set(0, y, 0.19); return b; });
  // Bras croisés devant, mains jointes, bagues dorées
  const brasHaut = [-1, 1].map((s) => {
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.38, 6, 10), costume);
    b.position.set(s * 0.36, 1.33, 0.04); b.rotation.set(-0.35, 0, s * 0.12); b.castShadow = true; return b;
  });
  const avantBras = [-1, 1].map((s) => {
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.3, 6, 10), costume);
    b.position.set(s * 0.19, 1.08, 0.2); b.rotation.set(0, 0, Math.PI / 2 + s * 0.18); return b;
  });
  const mains = [-1, 1].map((s) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), peau); m.position.set(s * 0.04, 1.09, 0.27); return m; });
  // Badge du personnel, sur le revers gauche
  const badge = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.065), new THREE.MeshBasicMaterial({
    map: texture("badge-de-niro", 256, 80, (c, w, h) => {
      c.fillStyle = "#101010"; c.fillRect(0, 0, w, h);
      c.strokeStyle = "#d4af37"; c.lineWidth = 5; c.strokeRect(6, 6, w - 12, h - 12);
      c.fillStyle = "#f5c869"; c.font = "700 42px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("De Niro", w / 2, h / 2 + 2);
    }),
  }));
  badge.position.set(-0.15, 1.5, 0.205);
  const bagues = [-1, 1].map((s) => { const b = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.01, 6, 12), or); b.position.set(s * 0.07, 1.11, 0.32); return b; });
  // Tête
  const cou = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.12, 12), peau); cou.position.y = 1.68;
  const teteG = new THREE.Group(); teteG.position.y = 1.88;
  const tete = new THREE.Mesh(new THREE.SphereGeometry(0.22, 22, 16), peau); tete.scale.set(0.92, 1.12, 1); tete.castShadow = true;
  const chev = new THREE.Mesh(new THREE.SphereGeometry(0.228, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2.1), matStd(0x1e1714, { roughness: 0.25, metalness: 0.2 }));
  chev.position.set(0, 0.05, -0.02); chev.rotation.x = -0.3;
  const sourcils = [-1, 1].map((s) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.018, 0.02), matStd(0x1e1714)); b.position.set(s * 0.065, 0.06, 0.2); b.rotation.z = s * 0.25; return b; });
  const yeux = [-1, 1].map((s) => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), matStd(0x120c0c, { roughness: 0.2 })); o.position.set(s * 0.065, 0.02, 0.195); return o; });
  const nez = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 8), peau); nez.position.set(0, -0.03, 0.22); nez.rotation.x = Math.PI / 2.4;
  const bouche = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.012, 0.02), matStd(0x6b3424)); bouche.position.set(0, -0.12, 0.2);
  const grain = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 4), matStd(0x5b3424)); grain.position.set(0.07, -0.06, 0.2);
  teteG.add(tete, chev, ...sourcils, ...yeux, nez, bouche, grain);
  haut.add(badge, veste, epaules, plastron, cravate, ...rev, pochette, ...boutons, ...brasHaut, ...avantBras, ...mains, ...bagues, cou, teteG);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  g.userData = { haut, tete: teteG };
  return g;
}

function croupier3D() {
  const g = new THREE.Group();
  const chemise = matStd(0xf3f4f1), gilet = matStd(0x1c222b, { roughness: 0.5 }), peau = matStd(0xd9a679, { roughness: 0.8 });
  const buste = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.8, 0.36), chemise);
  buste.position.y = 1.25; buste.castShadow = true;
  const gil = new THREE.Mesh(new THREE.BoxGeometry(0.67, 0.62, 0.37), gilet);
  gil.position.y = 1.16;
  const plastron = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.62, 0.02), chemise);
  plastron.position.set(0, 1.2, 0.19);
  // Nœud papillon de croupier
  const cravate = new THREE.Group();
  [-1, 1].forEach((sx) => { const n = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.09, 4), matStd(0x7a1420)); n.rotation.z = sx * Math.PI / 2; n.position.x = sx * 0.045; cravate.add(n); });
  cravate.position.set(0, 1.56, 0.2);
  const boutons = [1.1, 1.0].map((y) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), matStd(PALETTE.champagne, { metalness: 0.7, roughness: 0.3 })); b.position.set(0, y, 0.2); return b; });
  const cou = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.12, 12), peau); cou.position.y = 1.7;
  const tete = new THREE.Mesh(new THREE.SphereGeometry(0.23, 22, 16), peau); tete.position.y = 1.9; tete.castShadow = true;
  const chev = new THREE.Mesh(new THREE.SphereGeometry(0.245, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2.4), matStd(0x2a1d16));
  chev.position.set(0, 1.95, -0.03);
  // Visière lumineuse devant les yeux : la touche futuriste
  const visiere = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: PALETTE.lumiere }));
  visiere.position.set(0, 1.93, 0.2);
  const bouche = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.015, 0.02), matStd(0x6b3a2a));
  bouche.position.set(0, 1.8, 0.215);
  const oreilles = [-1, 1].map((s) => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), peau); o.position.set(s * 0.23, 1.9, 0); return o; });
  const bras = [-1, 1].map((s) => {
    const epaule = membre(0.15, 0.5, 0.16, chemise, s * 0.4, 1.58, 0);
    const avant = membre(0.13, 0.45, 0.14, chemise, 0, -0.5, 0);
    const main = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), peau); main.position.y = -0.48;
    avant.add(main); epaule.add(avant);
    epaule.rotation.x = -0.5; avant.rotation.x = -0.9;
    epaule.userData = { avant, main, repos: [-0.5, -0.9] };
    return epaule;
  });
  g.add(buste, gil, plastron, cravate, ...boutons, cou, tete, chev, visiere, bouche, ...oreilles, ...bras);
  g.userData = { bras, tete, visiere };
  return g;
}

// Respiration et petits gestes au repos ; « donner » tend un bras vers la table
function animerCroupier(g, t, geste) {
  const { bras, tete } = g.userData;
  g.position.y = Math.sin(t * 1.6) * 0.008;
  tete.rotation.y = geste ? 0 : Math.sin(t * 0.4) * 0.25;
  bras.forEach((b, i) => {
    const cible = geste && geste.bras === i ? [-1.25, -0.15] : b.userData.repos;
    b.rotation.x += (cible[0] + Math.sin(t * 1.4 + i) * 0.03 - b.rotation.x) * 0.15;
    b.userData.avant.rotation.x += (cible[1] - b.userData.avant.rotation.x) * 0.15;
  });
}
