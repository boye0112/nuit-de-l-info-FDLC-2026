/* ==========================================================
   DÉCOR 3D : mobilier du casino (machines à sous, roulettes,
   tables de jeu, lustres, colonnes) et objets des salles à
   thème (paillasse, atome, ADN, fusée, podium…).
   Tout est construit avec des formes simples, sans image.
   Chaque objet renvoie un groupe ; ceux qui bougent ont une
   fonction anime(dt, t).
   ========================================================== */
const OR = () => new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.28 });
const CHROME = () => new THREE.MeshStandardMaterial({ color: 0xd8dde3, metalness: 1, roughness: 0.18 });
const VERRE = () => new THREE.MeshStandardMaterial({ color: 0xcfe6f0, metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.25, depthWrite: false });
const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 20) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z); m.castShadow = true; if (parent) parent.add(m); return m;
};
const sphere = (r, mat, x, y, z, parent, seg = 16) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(6, seg * 0.7)), mat);
  m.position.set(x, y, z); m.castShadow = true; if (parent) parent.add(m); return m;
};
// Place un objet et réserve sa place au sol (obstacle)
function poser(g, obstacles, objet, x, z, ry = 0, emprise = [0.6, 0.6], h = 2) {
  objet.position.set(x, 0, z); objet.rotation.y = ry;
  g.add(objet);
  const [ex, ez] = Math.abs(Math.sin(ry)) > 0.7 ? [emprise[1], emprise[0]] : emprise;
  obstacles.push({ x0: x - ex, x1: x + ex, z0: z - ez, z1: z + ez, h });
  return objet;
}

/* ==========================================================
   CASINO
   ========================================================== */
// Machine à sous : meuble, fronton lumineux, trois rouleaux qui tournent, levier
function machineASous(couleur, titre, graine) {
  const g = new THREE.Group();
  const r = mulberry32(graine);
  const caisse = new THREE.MeshStandardMaterial({ color: couleur, metalness: 0.55, roughness: 0.35 });
  const noir = matStd(0x111014, { roughness: 0.4, metalness: 0.3 });
  const or = OR();
  boite(0.9, 1.0, 0.72, caisse, 0, 0.5, 0, g).castShadow = true;
  boite(0.94, 0.06, 0.76, or, 0, 1.02, 0, g);
  boite(0.86, 0.82, 0.5, caisse, 0, 1.45, -0.1, g).castShadow = true;
  // Pupitre incliné avec boutons lumineux
  const pupitre = boite(0.86, 0.06, 0.3, noir, 0, 1.06, 0.24, g); pupitre.rotation.x = 0.35;
  [-0.22, 0, 0.22].forEach((x, i) => { const b = cyl(0.04, 0.04, 0.03, lumineux([0xff5a4a, 0xffd24a, 0x5ad1ff][i]), x, 1.1, 0.26, g, 12); b.rotation.x = 0.35; });
  // Fenêtre des rouleaux
  boite(0.74, 0.44, 0.02, or, 0, 1.45, 0.16, g);
  const rouleaux = [-0.22, 0, 0.22].map((x) => {
    const t = texture("rouleaux", 128, 1024, dessinerRouleaux).clone();
    t.needsUpdate = true; t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 3 / SYMBOLES.length);
    t.offset.y = Math.floor(r() * SYMBOLES.length) / SYMBOLES.length;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.36), new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.55, roughness: 0.4 }));
    p.position.set(x, 1.45, 0.175); g.add(p);
    return { t, vitesse: 0, arret: 0 };
  });
  // Fronton
  const fronton = panneau(texture("fronton-" + titre + couleur, 512, 180, (c, w, h) => dessinerFrontonMachine(c, w, h, titre, "#" + couleur.toString(16).padStart(6, "0"))), 0.9, 0.32, { lum: 0.95 });
  fronton.position.set(0, 2.02, 0.02); g.add(fronton);
  boite(0.92, 0.04, 0.4, or, 0, 1.86, -0.05, g);
  const lueur = halo(0xffd9a0, 1.3, 0.25); lueur.position.set(0, 2.02, 0.15); g.add(lueur);
  // Levier sur le côté droit
  const levier = new THREE.Group(); levier.position.set(0.5, 1.25, 0.05); g.add(levier);
  cyl(0.06, 0.06, 0.1, CHROME(), 0, 0, 0, levier, 12).rotation.z = Math.PI / 2;
  cyl(0.02, 0.02, 0.5, CHROME(), 0.04, 0.25, 0, levier, 8);
  sphere(0.06, matStd(0xc62828, { roughness: 0.25 }), 0.04, 0.52, 0, levier, 12);
  let prochain = 1 + r() * 6;
  return {
    groupe: g, levier,
    lancer() {
      rouleaux.forEach((ro, i) => { ro.vitesse = 3 + r(); ro.arret = 0.9 + i * 0.45; });
    },
    anime(dt, t, auto = true) {
      if (auto && t > prochain) { prochain = t + 5 + r() * 9; this.lancer(); }
      rouleaux.forEach((ro) => {
        if (ro.vitesse <= 0) return;
        ro.t.offset.y = (ro.t.offset.y + ro.vitesse * dt) % 1;
        ro.arret -= dt;
        if (ro.arret <= 0) { ro.vitesse = 0; ro.t.offset.y = Math.round(ro.t.offset.y * SYMBOLES.length) / SYMBOLES.length; }
      });
      lueur.material.opacity = 0.2 + Math.sin(t * 4 + graine) * 0.06;
    },
  };
}

// Tabouret de bar
function tabouret() {
  const g = new THREE.Group();
  cyl(0.24, 0.24, 0.1, matStd(0x7a1420, { roughness: 0.6 }), 0, 0.72, 0, g, 20);
  cyl(0.03, 0.03, 0.68, CHROME(), 0, 0.36, 0, g, 8);
  cyl(0.2, 0.22, 0.03, CHROME(), 0, 0.02, 0, g, 20);
  const pied = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.015, 6, 20), CHROME()); pied.rotation.x = Math.PI / 2; pied.position.y = 0.3; g.add(pied);
  return g;
}

// Table de roulette : tapis numéroté, roue qui tourne, bille qui court en sens inverse
function tableRoulette() {
  const g = new THREE.Group();
  const bois = matStd(0x3b2317, { roughness: 0.45, metalness: 0.1 });
  boite(3.4, 0.16, 1.7, bois, 0, 0.9, 0, g).castShadow = true;
  const tapis = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.5), new THREE.MeshStandardMaterial({ map: texture("tapis-roulette", 1024, 480, dessinerTapisRoulette), roughness: 0.9 }));
  tapis.rotation.x = -Math.PI / 2; tapis.position.y = 0.985; g.add(tapis);
  [[-1.4, -0.6], [1.4, -0.6], [-1.4, 0.6], [1.4, 0.6]].forEach(([x, z]) => cyl(0.06, 0.05, 0.85, bois, x, 0.42, z, g, 10));
  // Cuvette et roue à gauche
  const cuvette = cyl(0.62, 0.5, 0.22, bois, -1.05, 1.08, 0, g, 40);
  void cuvette;
  const roue = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.04, 48), [
    matStd(0x3b2317), new THREE.MeshStandardMaterial({ map: texture("roue", 512, 512, dessinerRoue), roughness: 0.35, metalness: 0.2 }), matStd(0x3b2317)]);
  roue.position.set(-1.05, 1.18, 0); g.add(roue);
  // Cases de la roue : elles tournent avec la roue. Les cases « logo » portent le logo de la Nuit de l'Info
  for (let k = 0; k < CASES_ROUE; k++) {
    const a = (k + 0.5) * 2 * Math.PI / CASES_ROUE;     // angle de la case sur la roue
    const porte = new THREE.Group(); porte.rotation.y = -a; roue.add(porte);
    const logo = ROULETTE_LOGOS.includes(k);
    const couleur = logo ? 0xf5c542 : (k % 2 ? 0x8b1a1a : 0x111418);
    boite(0.1, 0.03, 0.17, matStd(couleur, { metalness: 0.3, roughness: 0.4 }), 0.42, 0.035, 0, porte);
    if (logo) {
      const marque = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.13), new THREE.MeshBasicMaterial({ map: logoDisque(LOGO_NUIT), transparent: true, depthWrite: false }));
      marque.rotation.x = -Math.PI / 2; marque.position.set(0.42, 0.054, 0); porte.add(marque);
    }
  }
  const axe = new THREE.Group(); axe.position.set(-1.05, 1.2, 0); g.add(axe);
  cyl(0.02, 0.03, 0.18, OR(), 0, 0.09, 0, axe, 10);
  [0, 1, 2, 3].forEach((k) => { const b = cyl(0.012, 0.012, 0.26, OR(), 0, 0.17, 0, axe, 6); b.rotation.z = Math.PI / 2; b.rotation.y = (k * Math.PI) / 2; });
  const bille = sphere(0.03, matStd(0xffffff, { roughness: 0.1 }), 0, 1.22, 0, g, 12);
  // Jetons posés sur le tapis
  const jetons = [0xc62828, 0x1d4ed8, 0x15803d, 0xf4efe4, 0x111111];
  for (let i = 0; i < 9; i++) {
    const x = -0.1 + (i % 5) * 0.32, z = -0.35 + Math.floor(i / 5) * 0.5, n = 2 + (i % 4);
    for (let k = 0; k < n; k++) cyl(0.05, 0.05, 0.018, matStd(jetons[(i + k) % 5], { roughness: 0.4 }), x, 0.995 + k * 0.019, z, g, 16);
  }
  let vitesseBille = 0;
  // Roulette : état partagé avec le jeu (roulette.js). Pendant une partie, l'animation d'ambiance s'arrête.
  const rr = {
    groupe: g, roue, axe, bille, enJeu: false, angleBille: 0,
    anime(dt, t) {
      if (rr.enJeu) return;
      roue.rotation.y += dt * 0.8; axe.rotation.y = roue.rotation.y;
      // Toutes les 12 s, la bille est relancée puis ralentit et tombe dans une case
      const cycle = t % 12;
      vitesseBille = cycle < 7 ? 6 * (1 - cycle / 7) + 0.8 : 0.8;
      rr.angleBille -= vitesseBille * dt;
      const rayon = cycle < 6 ? 0.58 : 0.42;
      bille.position.set(-1.05 + Math.cos(rr.angleBille) * rayon, cycle < 6 ? 1.24 : 1.21, Math.sin(rr.angleBille) * rayon);
    },
  };
  return rr;
}

// Table de poker ovale, cartes et piles de jetons, chaises tout autour
function tablePoker() {
  const g = new THREE.Group();
  const feutre = texture("feutre", 512, 320, (c, w, h) => {
    c.fillStyle = radial(c, w / 2, h / 2, 10, w * 0.6, [[0, "#146b47"], [1, "#0a3a26"]]); c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(0,0,0,${rand() * 0.06})`; c.fillRect(rand() * w, rand() * h, 1.5, 1.5); }
    c.strokeStyle = "rgba(245,200,105,.6)"; c.lineWidth = 3; ell(c, w / 2, h / 2, w * 0.38, h * 0.36); c.stroke();
  });
  const dessus = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshStandardMaterial({ map: feutre, roughness: 0.9 }));
  dessus.rotation.x = -Math.PI / 2; dessus.scale.set(1.45, 0.85, 1); dessus.position.y = 0.92; dessus.receiveShadow = true; g.add(dessus);
  const bord = new THREE.Mesh(new THREE.TorusGeometry(1, 0.08, 10, 48), matStd(0x2a1a12, { roughness: 0.4 }));
  bord.rotation.x = Math.PI / 2; bord.scale.set(1.5, 0.9, 1); bord.position.y = 0.93; bord.castShadow = true; g.add(bord);
  const plateau = cyl(1, 1, 0.1, matStd(0x2a1a12), 0, 0.86, 0, g, 48); plateau.scale.set(1.5, 1, 0.9);
  cyl(0.3, 0.5, 0.82, matStd(0x1a100c), 0, 0.41, 0, g, 20);
  const couleurs = [0xc62828, 0x1d4ed8, 0x15803d, 0x111111];
  [[-0.7, 0.2], [0.7, 0.25], [0, -0.4], [0.2, 0.4]].forEach(([x, z], i) => {
    for (let k = 0; k < 4 + i; k++) cyl(0.055, 0.055, 0.02, matStd(couleurs[(i + k) % 4]), x, 0.935 + k * 0.021, z, g, 16);
  });
  const dos = texture("dos-carte", 220, 320, dessinerDosCarte);
  [-0.3, -0.15, 0, 0.15, 0.3].forEach((x, i) => {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.17), new THREE.MeshStandardMaterial({ map: dos, roughness: 0.5 }));
    c.rotation.set(-Math.PI / 2, 0, (i - 2) * 0.08); c.position.set(x, 0.93, 0.02); g.add(c);
  });
  [0, 1, 2, 3, 4, 5].forEach((k) => {
    const a = (k / 6) * Math.PI * 2 + 0.3;
    const ch = chaise(); ch.position.set(Math.cos(a) * 1.95, 0, Math.sin(a) * 1.25); ch.rotation.y = -a - Math.PI / 2; g.add(ch);
  });
  return { groupe: g };
}
function chaise() {
  const g = new THREE.Group();
  const velours = matStd(0x7a1420, { roughness: 0.7 }), bois = matStd(0x2a1a12, { roughness: 0.45 });
  boite(0.5, 0.1, 0.5, velours, 0, 0.5, 0, g).castShadow = true;
  boite(0.5, 0.6, 0.08, velours, 0, 0.85, -0.22, g).castShadow = true;
  [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(([x, z]) => cyl(0.025, 0.025, 0.45, bois, x, 0.22, z, g, 6));
  return g;
}

// Lustre de cristal : anneaux dorés, bougies lumineuses, pampilles qui scintillent
function lustre(hauteurPlafond) {
  const g = new THREE.Group();
  const or = OR();
  cyl(0.025, 0.025, 1.2, or, 0, hauteurPlafond - 0.6, 0, g, 8);
  const corps = new THREE.Group(); corps.position.y = hauteurPlafond - 1.6; g.add(corps);
  sphere(0.16, or, 0, 0.1, 0, corps);
  const cristal = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.05, emissive: 0x332a1a });
  const geoPampille = new THREE.OctahedronGeometry(0.045);
  [[1.0, 0], [0.62, 0.35]].forEach(([r, y]) => {
    const anneau = new THREE.Mesh(new THREE.TorusGeometry(r, 0.03, 8, 48), or); anneau.rotation.x = Math.PI / 2; anneau.position.y = y; corps.add(anneau);
    const n = Math.round(r * 14);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const p = new THREE.Mesh(geoPampille, cristal); p.position.set(x, y - 0.12, z); p.scale.y = 2; corps.add(p);
      if (k % 2 === 0) {
        cyl(0.02, 0.02, 0.12, lumineux(0xfff2d6), x, y + 0.08, z, corps, 6);
        const h = halo(0xffd9a0, 0.5, 0.5); h.position.set(x, y + 0.16, z); corps.add(h);
      }
    }
  });
  const grand = halo(0xffd2a0, 3.5, 0.18); grand.position.y = 0.1; corps.add(grand);
  return { groupe: g, anime(dt, t) { corps.rotation.y = t * 0.05; } };
}

// Colonne crème à base et chapiteau dorés
function colonne(h) {
  const g = new THREE.Group();
  const marbre = matStd(0xe8dccb, { roughness: 0.3, metalness: 0.05 });
  cyl(0.38, 0.42, h - 0.7, marbre, 0, h / 2, 0, g, 24).receiveShadow = true;
  boite(1.0, 0.3, 1.0, OR(), 0, 0.15, 0, g);
  boite(1.0, 0.35, 1.0, OR(), 0, h - 0.18, 0, g);
  cyl(0.48, 0.38, 0.2, OR(), 0, h - 0.45, 0, g, 24);
  return g;
}

// Figurant habillé au hasard parmi quelques tenues de soirée
const TENUES = [
  { veste: 0x1f2a44, pant: 0x14161c, peau: 0xd6a27c, chev: 0x3b2a1c },
  { veste: 0x6b1d2a, pant: 0x1a1316, peau: 0xa8714f, chev: 0x161010 },
  { veste: 0x2e3b2e, pant: 0x14161c, peau: 0xf0c8a4, chev: 0xb08850 },
  { veste: 0x3a2f4a, pant: 0x1c1822, peau: 0x7a4a30, chev: 0x0f0b0a },
  { veste: 0x8a7a5a, pant: 0x2a241c, peau: 0xe6b894, chev: 0x5a3a24 },
];
function figurant(i) { return visiteur3D({ ...TENUES[i % TENUES.length], badge: false }); }

/* ==========================================================
   SALLES À THÈME : objets en rapport avec le thème
   decorSalle(id, g, obstacles, S) renvoie une fonction anime(dt, t)
   S = { X, Z, H } : demi-dimensions de la salle
   ========================================================== */
function socleExpo(g, x, z, h = 0.9, r = 0.5) {
  const s = cyl(r, r + 0.1, h, matStd(0xe6e1d6, { roughness: 0.4 }), x, h / 2, z, g, 32); s.receiveShadow = true;
  const bague = new THREE.Mesh(new THREE.TorusGeometry(r + 0.02, 0.02, 6, 40), OR()); bague.rotation.x = Math.PI / 2; bague.position.set(x, h, z); g.add(bague);
  return h;
}
function vitrine(g, obstacles, x, z, w = 1.4, d = 0.8) {
  boite(w, 0.9, d, matStd(0x24282f, { roughness: 0.4, metalness: 0.3 }), x, 0.45, z, g).castShadow = true;
  boite(w, 0.9, d, VERRE(), x, 1.35, z, g);
  boite(w + 0.04, 0.04, d + 0.04, OR(), x, 1.81, z, g);
  const l = new THREE.PointLight(0xfff2dc, 0.4, 2.2); l.position.set(x, 1.7, z); g.add(l);
  obstacles.push({ x0: x - w / 2 - 0.1, x1: x + w / 2 + 0.1, z0: z - d / 2 - 0.1, z1: z + d / 2 + 0.1, h: 1.9 });
  return 0.92;   // hauteur du plateau d'exposition
}
function paillasse(g, obstacles, x, z, w = 2.6) {
  boite(w, 0.85, 0.8, matStd(0x2c3440, { roughness: 0.5 }), x, 0.425, z, g).castShadow = true;
  boite(w + 0.06, 0.06, 0.86, matStd(0xeceff2, { roughness: 0.25 }), x, 0.88, z, g);
  obstacles.push({ x0: x - w / 2 - 0.1, x1: x + w / 2 + 0.1, z0: z - 0.5, z1: z + 0.5, h: 1 });
}
function fiole(g, x, y, z, couleur, forme = "erlen") {
  const verre = VERRE();
  const liquide = new THREE.MeshStandardMaterial({ color: couleur, emissive: couleur, emissiveIntensity: 0.45, roughness: 0.2, transparent: true, opacity: 0.85 });
  if (forme === "erlen") {
    cyl(0.04, 0.15, 0.26, verre, x, y + 0.13, z, g, 20); cyl(0.035, 0.035, 0.12, verre, x, y + 0.32, z, g, 12);
    cyl(0.07, 0.14, 0.12, liquide, x, y + 0.06, z, g, 20);
  } else if (forme === "ballon") {
    sphere(0.12, verre, x, y + 0.12, z, g, 20); cyl(0.03, 0.03, 0.18, verre, x, y + 0.3, z, g, 10);
    sphere(0.1, liquide, x, y + 0.1, z, g, 16).scale.y = 0.7;
  } else {
    cyl(0.03, 0.03, 0.22, verre, x, y + 0.11, z, g, 10); cyl(0.026, 0.026, 0.12, liquide, x, y + 0.06, z, g, 10);
  }
  const h = halo(couleur, 0.4, 0.35); h.position.set(x, y + 0.08, z); g.add(h);
}

function decorSalle(id, g, obstacles, S) {
  const { X, Z, H } = S;
  const anims = [];
  const th = themeOf(id);
  const coul = hexNum(doux(th, 0.3));
  const ZM = -3.6;   // rangée d'objets au milieu de la salle (gauche et droite du socle central)

  if (id === "sciences") {
    // Paillasse de laboratoire avec fioles colorées
    paillasse(g, obstacles, -X + 2, -Z + 0.9);
    [[0x7fe0a0, "erlen"], [0x5ab4ff, "ballon"], [0xffb85a, "tube"], [0xff7a9a, "erlen"], [0xc9a6ff, "ballon"]].forEach(([c, f], i) => fiole(g, -X + 1.0 + i * 0.5, 0.91, -Z + 0.85, c, f));
    // Tableau noir
    const tn = panneau(texture("tableau-noir", 768, 420, dessinerTableauNoir), 3.4, 1.85, { lum: 0.15 });
    tn.position.set(X - 2.6, 2.6, -Z + 0.27); g.add(tn);
    boite(3.6, 2.05, 0.06, matStd(0x5a3a22), X - 2.6, 2.6, -Z + 0.2, g);
    boite(3.4, 0.06, 0.16, matStd(0x5a3a22), X - 2.6, 1.6, -Z + 0.3, g);
    // Grand atome qui tourne
    const ha = socleExpo(g, -4.8, ZM);
    const atome = new THREE.Group(); atome.position.set(-4.8, ha + 1.0, ZM); g.add(atome);
    [0xd65a5a, 0x5a8ad6].forEach((c, i) => [0, 1, 2].forEach((k) => sphere(0.12, matStd(c, { roughness: 0.3 }), Math.cos(k * 2.1 + i) * 0.1, (i - 0.5) * 0.12, Math.sin(k * 2.1 + i) * 0.1, atome)));
    const electrons = [0, 1, 2].map((k) => {
      const orbite = new THREE.Group(); orbite.rotation.set(k * 1.05, k * 0.6, 0); atome.add(orbite);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.012, 6, 64), lumineux(0x9fd8ff)); orbite.add(ring);
      const e = sphere(0.06, lumineux(0xd8f2ff), 0.75, 0, 0, orbite, 10);
      const h = halo(0x9fd8ff, 0.4, 0.7); e.add(h);
      return { orbite, e, v: 1.4 + k * 0.5 };
    });
    obstacles.push({ x0: -5.4, x1: -4.2, z0: ZM - 0.6, z1: ZM + 0.6, h: 2 });
    anims.push((dt, t) => { atome.rotation.y = t * 0.3; electrons.forEach((o, i) => { const a = t * o.v + i; o.e.position.set(Math.cos(a) * 0.75, Math.sin(a) * 0.75, 0); }); });
    // Pendule de Newton sur un guéridon
    const hp = socleExpo(g, 4.8, ZM, 0.95, 0.55);
    const pendule = new THREE.Group(); pendule.position.set(4.8, hp, ZM); g.add(pendule);
    const chrome = CHROME();
    [-0.32, 0.32].forEach((x) => [-0.15, 0.15].forEach((z) => cyl(0.012, 0.012, 0.6, chrome, x, 0.3, z, pendule, 6)));
    [-0.15, 0.15].forEach((z) => { const b = cyl(0.012, 0.012, 0.66, chrome, 0, 0.6, z, pendule, 6); b.rotation.z = Math.PI / 2; });
    const billes = [-2, -1, 0, 1, 2].map((k) => {
      const piv = new THREE.Group(); piv.position.set(k * 0.1, 0.6, 0); pendule.add(piv);
      [-0.15, 0.15].forEach((z) => { const f = cyl(0.002, 0.002, 0.42, matStd(0x999999), 0, -0.21, z / 2, piv, 4); f.rotation.x = z > 0 ? 0.33 : -0.33; });
      sphere(0.05, chrome, 0, -0.42, 0, piv, 16);
      return piv;
    });
    obstacles.push({ x0: 4.2, x1: 5.4, z0: ZM - 0.6, z1: ZM + 0.6, h: 2 });
    anims.push((dt, t) => {
      const s = Math.sin(t * 4.2);
      billes[0].rotation.z = s < 0 ? s * 0.6 : 0;
      billes[4].rotation.z = s > 0 ? s * 0.6 : 0;
    });
    // Étagère de livres le long du mur gauche
    const et = new THREE.Group(); et.position.set(-X + 0.45, 0, 4.2); et.rotation.y = Math.PI / 2; g.add(et);
    const bois = matStd(0x4a2f1c, { roughness: 0.6 });
    boite(2.4, 2.6, 0.5, bois, 0, 1.3, -0.05, et).castShadow = true;
    const rl = mulberry32(5);
    [0.35, 0.95, 1.55, 2.15].forEach((y) => {
      boite(2.3, 0.04, 0.46, matStd(0x2e1c10), 0, y - 0.25, 0.02, et);
      let x = -1.05;
      while (x < 1.0) { const w = 0.06 + rl() * 0.07, h = 0.32 + rl() * 0.16; boite(w, h, 0.32, matStd([0x7a1f1f, 0x1f3a6b, 0x2f5a2f, 0x8a6a2a, 0x3a2a4a][Math.floor(rl() * 5)], { roughness: 0.7 }), x + w / 2, y - 0.23 + h / 2, 0.08, et); x += w + 0.01; }
    });
    obstacles.push({ x0: -X, x1: -X + 0.9, z0: 2.9, z1: 5.5, h: 3 });
  }

  else if (id === "medecine") {
    // Grande double hélice d'ADN qui tourne
    socleExpo(g, -4.8, ZM, 0.3, 0.7);
    const adn = new THREE.Group(); adn.position.set(-4.8, 0.35, ZM); g.add(adn);
    const bases = [0xff8a9a, 0x8ad0ff, 0xffd27a, 0x9ae6b4];
    for (let i = 0; i < 26; i++) {
      const y = i * 0.13, a = i * 0.42;
      const p1 = new THREE.Vector3(Math.cos(a) * 0.45, y, Math.sin(a) * 0.45), p2 = new THREE.Vector3(-p1.x, y, -p1.z);
      sphere(0.07, matStd(0xe8eef6, { roughness: 0.25, metalness: 0.3 }), p1.x, y, p1.z, adn, 12);
      sphere(0.07, matStd(0xe8eef6, { roughness: 0.25, metalness: 0.3 }), p2.x, y, p2.z, adn, 12);
      const barre = cyl(0.025, 0.025, 0.9, new THREE.MeshStandardMaterial({ color: bases[i % 4], emissive: bases[i % 4], emissiveIntensity: 0.35 }), 0, y, 0, adn, 8);
      barre.rotation.z = Math.PI / 2; barre.rotation.y = -a;
    }
    obstacles.push({ x0: -5.6, x1: -4.0, z0: ZM - 0.8, z1: ZM + 0.8, h: 4 });
    anims.push((dt, t) => (adn.rotation.y = t * 0.4));
    // Moniteur cardiaque (courbe qui défile)
    const mon = new THREE.Group(); mon.position.set(4.8, 0, ZM); g.add(mon);
    cyl(0.04, 0.04, 1.5, CHROME(), 0, 0.75, 0, mon, 8);
    cyl(0.3, 0.3, 0.04, CHROME(), 0, 0.02, 0, mon, 20);
    boite(1.1, 0.72, 0.12, matStd(0x1b2028, { roughness: 0.4 }), 0, 1.75, 0, mon).castShadow = true;
    const texEcg = texture("ecg", 512, 256, dessinerECG).clone(); texEcg.needsUpdate = true; texEcg.wrapS = THREE.RepeatWrapping;
    const ecran = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.6), new THREE.MeshBasicMaterial({ map: texEcg }));
    ecran.position.set(0, 1.75, 0.065); mon.add(ecran);
    const bip = sphere(0.03, lumineux(0xff4a4a), 0.45, 2.04, 0.07, mon, 8);
    obstacles.push({ x0: 4.4, x1: 5.2, z0: ZM - 0.4, z1: ZM + 0.4, h: 2.2 });
    anims.push((dt, t) => { texEcg.offset.x = (t * 0.35) % 1; bip.visible = (t * 1.2) % 1 < 0.15; });
    // Lit d'hôpital et perfusion
    const lit = new THREE.Group(); lit.position.set(X - 1.3, 0, 4.6); lit.rotation.y = -Math.PI / 2; g.add(lit);
    const metal = matStd(0xc8ced6, { metalness: 0.7, roughness: 0.3 });
    boite(2.1, 0.12, 0.95, metal, 0, 0.6, 0, lit);
    boite(2.0, 0.18, 0.9, matStd(0xf4f6f8, { roughness: 0.8 }), 0, 0.75, 0, lit);
    boite(0.5, 0.12, 0.6, matStd(0xffffff, { roughness: 0.9 }), -0.7, 0.9, 0, lit);
    boite(1.2, 0.06, 0.92, matStd(0x6aa6c9, { roughness: 0.9 }), 0.35, 0.86, 0, lit);
    [[-1, 0.9], [1, 0.75]].forEach(([x, h]) => boite(0.06, h, 0.95, metal, x, h / 2 + 0.1, 0, lit));
    [[-0.95, -0.4], [-0.95, 0.4], [0.95, -0.4], [0.95, 0.4]].forEach(([x, z]) => cyl(0.03, 0.03, 0.55, metal, x, 0.3, z, lit, 6));
    cyl(0.02, 0.02, 1.9, CHROME(), -1.2, 0.95, 0.55, lit, 6);
    boite(0.18, 0.28, 0.06, new THREE.MeshStandardMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.7 }), -1.2, 1.75, 0.55, lit);
    obstacles.push({ x0: X - 1.9, x1: X - 0.2, z0: 3.4, z1: 5.9, h: 1.2 });
    // Vitrine : gélules géantes et flacons
    const hv = vitrine(g, obstacles, X - 2.4, -Z + 1.0, 1.8, 0.8);
    [[0xff7a7a, 0xffffff], [0x7ab8ff, 0xffe27a], [0x9ae6b4, 0xffffff]].forEach(([c1, c2], i) => {
      const gl = new THREE.Group(); gl.position.set(X - 3.0 + i * 0.6, hv + 0.12, -Z + 1.0); gl.rotation.z = Math.PI / 2 + (i - 1) * 0.3; g.add(gl);
      const geo = new THREE.CapsuleGeometry(0.09, 0.14, 6, 12);
      const a = new THREE.Mesh(geo, matStd(c1, { roughness: 0.2 })); a.scale.y = 0.5; a.position.y = 0.06; gl.add(a);
      const b = new THREE.Mesh(geo, matStd(c2, { roughness: 0.2 })); b.scale.y = 0.5; b.position.y = -0.06; gl.add(b);
    });
    // Microscope sur paillasse
    paillasse(g, obstacles, -X + 2, -Z + 0.9, 2.2);
    microscope(g, -X + 1.6, 0.91, -Z + 0.9);
    [0x9ae6b4, 0xff8a9a, 0x8ad0ff].forEach((c, i) => fiole(g, -X + 2.3 + i * 0.25, 0.91, -Z + 0.9, c, "tube"));
    // Croix de pharmacie lumineuse
    const croix = new THREE.Group(); croix.position.set(-X + 0.26, 3.2, 4.4); croix.rotation.y = Math.PI / 2; g.add(croix);
    const vert = lumineux(0x5fd08a);
    boite(0.7, 0.22, 0.05, vert, 0, 0, 0, croix); boite(0.22, 0.7, 0.05, vert, 0, 0, 0, croix);
    const hc = halo(0x5fd08a, 1.8, 0.35); croix.add(hc);
    anims.push((dt, t) => (hc.material.opacity = 0.25 + Math.sin(t * 2) * 0.1));
  }

  else if (id === "espace") {
    // Ciel étoilé sous le plafond
    const pts = [];
    for (let i = 0; i < 400; i++) pts.push((rand() * 2 - 1) * X, H - 0.3 - rand() * 0.6, (rand() * 2 - 1) * Z);
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    g.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xe6ecff, size: 0.05 })));
    // Fusée
    const fusee = new THREE.Group(); fusee.position.set(-5, 0, ZM); g.add(fusee);
    const blanc = matStd(0xf2f4f7, { roughness: 0.35, metalness: 0.2 }), rouge = matStd(0xc0392b, { roughness: 0.35 });
    cyl(0.9, 1.1, 0.3, matStd(0x2a2f38), 0, 0.15, 0, fusee, 24);
    cyl(0.32, 0.45, 0.5, matStd(0x3a3f48, { metalness: 0.8, roughness: 0.3 }), 0, 0.55, 0, fusee, 20);
    cyl(0.42, 0.42, 2.6, blanc, 0, 2.1, 0, fusee, 24);
    cyl(0.42, 0.42, 0.18, rouge, 0, 2.7, 0, fusee, 24);
    const nez = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.0, 24), rouge); nez.position.y = 3.9; nez.castShadow = true; fusee.add(nez);
    const hublot = new THREE.Mesh(new THREE.CircleGeometry(0.12, 20), new THREE.MeshStandardMaterial({ color: 0x9fd8ff, emissive: 0x2a6a9a, metalness: 0.6, roughness: 0.1 }));
    hublot.position.set(0, 3.0, 0.425); fusee.add(hublot);
    [0, 1, 2, 3].forEach((k) => { const a = new THREE.Group(); a.rotation.y = (k * Math.PI) / 2; fusee.add(a); const f = boite(0.06, 0.8, 0.5, rouge, 0, 1.2, 0.6, a); f.rotation.x = -0.25; });
    const flamme = halo(0xffa04a, 1.3, 0.5); flamme.position.y = 0.35; fusee.add(flamme);
    obstacles.push({ cx: -5, cz: ZM, rx: 1.1, rz: 1.1, h: 5 });
    anims.push((dt, t) => (flamme.material.opacity = 0.35 + Math.random() * 0.15));
    // Planètes suspendues qui tournent
    const planetes = [];
    [[4.5, 4.4, 3, 0.55, "#c9a06a", true, true], [-3, 4.6, -3.5, 0.35, "#b5523a", false], [3, 4.7, -4, 0.42, "#3a6ab5", true]].forEach(([x, y, z, r, base, bandes, anneau]) => {
      const pl = new THREE.Group(); pl.position.set(x, y, z); g.add(pl);
      cyl(0.006, 0.006, H - y, matStd(0x888888), 0, (H - y) / 2, 0, pl, 4);
      const s = sphere(r, new THREE.MeshStandardMaterial({ map: texture("planete-" + base, 256, 128, (c, w, h) => dessinerPlanete(c, w, h, base, bandes)), roughness: 0.7 }), 0, 0, 0, pl, 32);
      if (anneau) { const a = new THREE.Mesh(new THREE.RingGeometry(r * 1.3, r * 2.0, 48), new THREE.MeshStandardMaterial({ color: 0xd9c49a, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })); a.rotation.x = Math.PI / 2.4; pl.add(a); }
      planetes.push(s);
    });
    anims.push((dt, t) => planetes.forEach((p, i) => (p.rotation.y = t * (0.3 + i * 0.15))));
    // Satellite qui tourne sur lui-même
    const sat = new THREE.Group(); sat.position.set(-5, 4.2, 3.5); g.add(sat);
    sphere(0.28, CHROME(), 0, 0, 0, sat, 24);
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => { const ant = cyl(0.008, 0.008, 1.2, CHROME(), a * 0.45, -0.2, b * 0.45, sat, 4); ant.rotation.set(b * 0.6, 0, -a * 0.6); });
    anims.push((dt, t) => { sat.rotation.y = t * 0.5; sat.position.y = 4.2 + Math.sin(t) * 0.05; });
    // Casque d'astronaute sur un socle
    const hs = socleExpo(g, 4.8, ZM, 1.0, 0.45);
    const casque = new THREE.Group(); casque.position.set(4.8, hs + 0.32, ZM); g.add(casque);
    sphere(0.32, matStd(0xf4f6f8, { roughness: 0.4 }), 0, 0, 0, casque, 32);
    const visiere = new THREE.Mesh(new THREE.SphereGeometry(0.29, 32, 16, -Math.PI / 2.6, Math.PI / 1.3, Math.PI / 4, Math.PI / 2.4), new THREE.MeshStandardMaterial({ color: 0xd4a537, metalness: 1, roughness: 0.08 }));
    visiere.position.z = 0.06; casque.add(visiere);
    cyl(0.3, 0.3, 0.1, matStd(0x9aa3ad, { metalness: 0.7 }), 0, -0.3, 0, casque, 24);
    obstacles.push({ x0: 4.2, x1: 5.4, z0: ZM - 0.6, z1: ZM + 0.6, h: 2 });
    anims.push((dt, t) => (casque.rotation.y = Math.sin(t * 0.5) * 0.6));
    // Petit robot d'exploration qui fait des allers-retours
    const plate = boite(3.2, 0.1, 1.4, matStd(0x6a4a3a, { roughness: 0.95 }), X - 2.6, 0.05, -Z + 1.2, g); plate.receiveShadow = true;
    const rover = new THREE.Group(); rover.position.set(X - 2.6, 0.1, -Z + 1.2); g.add(rover);
    boite(0.7, 0.18, 0.45, matStd(0xd9dde2, { metalness: 0.5, roughness: 0.4 }), 0, 0.3, 0, rover).castShadow = true;
    boite(0.8, 0.02, 0.5, new THREE.MeshStandardMaterial({ color: 0x1d3a6a, metalness: 0.8, roughness: 0.2 }), 0, 0.41, 0, rover);
    cyl(0.015, 0.015, 0.35, CHROME(), 0.25, 0.58, 0, rover, 6);
    boite(0.1, 0.07, 0.08, matStd(0x2a2f38), 0.25, 0.77, 0, rover);
    [-0.28, 0, 0.28].forEach((x) => [-0.27, 0.27].forEach((z) => { const r = cyl(0.08, 0.08, 0.06, matStd(0x222222), x, 0.12, z, rover, 12); r.rotation.x = Math.PI / 2; }));
    obstacles.push({ x0: X - 4.3, x1: X - 0.9, z0: -Z + 0.4, z1: -Z + 2.0, h: 0.9 });
    anims.push((dt, t) => { const k = Math.sin(t * 0.4); rover.position.x = X - 2.6 + k * 1.1; rover.rotation.y = Math.cos(t * 0.4) > 0 ? 0 : Math.PI; });
    // Vitrine : roche lunaire (réplique décorative)
    const hv = vitrine(g, obstacles, -X + 2, -Z + 1.0, 1.4, 0.8);
    const roche = new THREE.Mesh(new THREE.DodecahedronGeometry(0.17, 1), matStd(0x8a8a8f, { roughness: 1 }));
    roche.scale.set(1.3, 0.8, 1); roche.position.set(-X + 2, hv + 0.14, -Z + 1.0); g.add(roche);
  }

  else if (id === "sport") {
    // Piste d'athlétisme au sol avec deux haies
    const tex = texture("piste", 1024, 256, dessinerPiste);
    const piste = new THREE.Mesh(new THREE.PlaneGeometry(2 * X - 1, 2.4), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
    piste.rotation.x = -Math.PI / 2; piste.position.set(0, 0.012, 5.2); piste.receiveShadow = true; g.add(piste);
    [-6, 6].forEach((x) => {
      const haie = new THREE.Group(); haie.position.set(x, 0, 5.2); haie.rotation.y = Math.PI / 2; g.add(haie);
      [-1, 1].forEach((s) => { cyl(0.025, 0.025, 0.8, matStd(0xeeeeee), s * 1.0, 0.4, 0, haie, 6); boite(0.05, 0.03, 0.4, matStd(0x333333), s * 1.0, 0.02, 0, haie); });
      boite(2.1, 0.14, 0.03, matStd(0xffffff), 0, 0.78, 0, haie);
      boite(0.7, 0.14, 0.035, matStd(0x111111), 0, 0.78, 0, haie);
      obstacles.push({ x0: x - 0.15, x1: x + 0.15, z0: 4.1, z1: 6.3, h: 0.9 });
    });
    // Podium 1-2-3 avec coupe dorée
    const pod = new THREE.Group(); pod.position.set(-X + 2.6, 0, -Z + 1.2); g.add(pod);
    [[0, 1.0, "1"], [-1.0, 0.7, "2"], [1.0, 0.45, "3"]].forEach(([x, h, n]) => {
      boite(0.95, h, 0.9, matStd(0xf2f4f7, { roughness: 0.4 }), x, h / 2, 0, pod).castShadow = true;
      const num = panneau(texture("podium-" + n, 128, 128, (c, w, hh) => { c.fillStyle = "#1f2630"; c.font = `800 90px ${SANS}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(n, w / 2, hh / 2 + 4); }), 0.4, 0.4, { basic: true, transparent: true });
      num.position.set(x, h / 2, 0.46); pod.add(num);
    });
    const coupe = new THREE.Group(); coupe.position.set(0, 1.0, 0); pod.add(coupe);
    const or = OR();
    cyl(0.16, 0.2, 0.08, matStd(0x2a1a12), 0, 0.04, 0, coupe, 16);
    cyl(0.04, 0.06, 0.3, or, 0, 0.23, 0, coupe, 12);
    const vasque = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), or); vasque.rotation.x = Math.PI; vasque.position.y = 0.38; coupe.add(vasque);
    vasque.material.side = THREE.DoubleSide;
    [-1, 1].forEach((s) => { const anse = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 8, 20, Math.PI), or); anse.position.set(s * 0.24, 0.5, 0); anse.rotation.z = s * -Math.PI / 2; coupe.add(anse); });
    const hc = halo(0xffe2a0, 1.2, 0.3); hc.position.y = 0.5; coupe.add(hc);
    obstacles.push({ x0: -X + 1.0, x1: -X + 4.2, z0: -Z + 0.6, z1: -Z + 1.8, h: 1.6 });
    anims.push((dt, t) => (coupe.rotation.y = t * 0.6));
    // Panier de basket au mur droit, ballon qui rebondit
    const panier = new THREE.Group(); panier.position.set(X - 0.25, 0, 2.6); panier.rotation.y = -Math.PI / 2; g.add(panier);
    boite(1.8, 1.05, 0.05, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, roughness: 0.2 }), 0, 3.3, 0.3, panier);
    boite(0.6, 0.45, 0.06, lumineux(0xd0d4da), 0, 3.15, 0.33, panier);
    boite(0.08, 0.08, 0.3, matStd(0x333333), 0, 3.0, 0.15, panier);
    const cercle = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.015, 8, 32), matStd(0xe2581c, { metalness: 0.4 })); cercle.rotation.x = Math.PI / 2; cercle.position.set(0, 3.0, 0.56); panier.add(cercle);
    const filet = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.14, 0.4, 16, 3, true), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.6 }));
    filet.position.set(0, 2.8, 0.56); panier.add(filet);
    const ballon = sphere(0.12, new THREE.MeshStandardMaterial({ map: texture("basket", 128, 64, (c, w, h) => { c.fillStyle = "#d9631e"; c.fillRect(0, 0, w, h); c.strokeStyle = "#2a1408"; c.lineWidth = 3; line(c, [[0, h / 2], [w, h / 2]]); line(c, [[w / 4, 0], [w / 4, h]]); line(c, [[(3 * w) / 4, 0], [(3 * w) / 4, h]]); }), roughness: 0.7 }), X - 1.4, 0.12, 2.6, g, 20);
    anims.push((dt, t) => { const k = (t * 1.3) % 1; ballon.position.y = 0.12 + 4 * k * (1 - k) * 1.3; ballon.rotation.z = t * 3; });
    obstacles.push({ x0: X - 1.8, x1: X - 1.0, z0: 2.2, z1: 3.0, h: 0.5 });
    // Vitrine de médailles
    const hv = vitrine(g, obstacles, X - 2.6, -Z + 1.0, 1.8, 0.8);
    [[0xd4af37, -0.5], [0xc0c6cc, 0], [0xb0703a, 0.5]].forEach(([c, dx]) => {
      const m = cyl(0.12, 0.12, 0.025, new THREE.MeshStandardMaterial({ color: c, metalness: 0.95, roughness: 0.25 }), X - 2.6 + dx, hv + 0.3, -Z + 1.0, g, 28);
      m.rotation.x = Math.PI / 2;
      boite(0.06, 0.25, 0.01, matStd(0x1d4ed8), X - 2.6 + dx, hv + 0.5, -Z + 0.99, g);
    });
    // Ballons sur socles
    const hb = socleExpo(g, -4.8, ZM, 0.9, 0.4);
    sphere(0.22, new THREE.MeshStandardMaterial({ map: texture("foot", 256, 128, (c, w, h) => { c.fillStyle = "#f4f4f4"; c.fillRect(0, 0, w, h); c.fillStyle = "#1a1a1a"; for (let i = 0; i < 12; i++) { poly(c, [0, 1, 2, 3, 4].map((k) => [(i % 6) * 44 + 22 + Math.cos(k * 1.257) * 12, Math.floor(i / 6) * 64 + 32 + Math.sin(k * 1.257) * 12])); c.fill(); } }), roughness: 0.5 }), -4.8, hb + 0.22, ZM, g, 28);
    obstacles.push({ x0: -5.3, x1: -4.3, z0: ZM - 0.5, z1: ZM + 0.5, h: 1.3 });
    // Haltère olympique sur son support
    const halt = new THREE.Group(); halt.position.set(4.8, 0, ZM); g.add(halt);
    [-0.9, 0.9].forEach((x) => { boite(0.08, 1.0, 0.08, matStd(0x2a2f38, { metalness: 0.6 }), x, 0.5, 0, halt); boite(0.4, 0.04, 0.4, matStd(0x2a2f38), x, 0.02, 0, halt); });
    const barre = cyl(0.025, 0.025, 2.4, CHROME(), 0, 1.02, 0, halt, 10); barre.rotation.z = Math.PI / 2;
    [-1, 1].forEach((sx) => [[0.24, 1.08, 0x1d4ed8], [0.2, 1.16, 0xc62828]].forEach(([r, x, c]) => { const d = cyl(r, r, 0.07, matStd(c, { roughness: 0.4 }), sx * x, 1.02, 0, halt, 28); d.rotation.z = Math.PI / 2; }));
    obstacles.push({ x0: 3.5, x1: 6.1, z0: ZM - 0.4, z1: ZM + 0.4, h: 1.3 });
    // Tableau d'affichage avec chronomètre qui tourne (décoratif)
    const tableau = panneau(texture("vide", 4, 4, () => {}), 3.0, 1.0, { basic: true });
    tableau.position.set(-X + 0.26, 3.5, 2.6); tableau.rotation.y = Math.PI / 2; g.add(tableau);
    boite(0.1, 1.15, 3.15, matStd(0x111418), -X + 0.2, 3.5, 2.6, g);
    let derniere = -1;
    anims.push((dt, t) => {
      const s = Math.floor(t * 10) / 10;
      if (s === derniere) return;
      derniere = s;
      tableau.material.map = retexture("chrono", 600, 200, (c, w, h) => {
        c.fillStyle = "#06080a"; c.fillRect(0, 0, w, h);
        c.fillStyle = "#ffb347"; c.font = `700 ${h * 0.5}px ui-monospace, Menlo, monospace`; c.textAlign = "center"; c.textBaseline = "middle";
        c.shadowColor = "#ff8a2a"; c.shadowBlur = 12;
        c.fillText((s % 60).toFixed(1).padStart(4, "0") + " s", w / 2, h * 0.58);
        c.font = `600 ${h * 0.16}px ${SANS}`; c.fillStyle = "#9fb0c2"; c.shadowBlur = 0; c.fillText("CHRONO", w / 2, h * 0.17);
      });
      tableau.material.needsUpdate = true;
    });
  }

  // Lumière d'accent à la couleur du thème au-dessus des objets
  const acc = new THREE.PointLight(coul, 0.4, 9); acc.position.set(0, H - 1, 4); g.add(acc);
  return (dt, t) => anims.forEach((f) => f(dt, t));
}

function microscope(g, x, y, z) {
  const m = new THREE.Group(); m.position.set(x, y, z); g.add(m);
  const noir = matStd(0x1d2128, { roughness: 0.4 }), blanc = matStd(0xeef1f4, { roughness: 0.4 });
  boite(0.3, 0.05, 0.36, noir, 0, 0.025, 0, m);
  const bras = boite(0.08, 0.45, 0.1, blanc, 0, 0.27, -0.12, m); bras.rotation.x = 0.2;
  boite(0.2, 0.03, 0.2, noir, 0, 0.16, 0.02, m);
  const tube = cyl(0.04, 0.04, 0.3, blanc, 0, 0.42, -0.02, m, 12); tube.rotation.x = -0.4;
  cyl(0.02, 0.02, 0.1, noir, 0, 0.26, 0.02, m, 8);
}
