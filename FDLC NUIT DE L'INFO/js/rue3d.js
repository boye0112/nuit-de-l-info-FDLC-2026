/* ==========================================================
   RUE 3D : une rue la nuit devant le casino.
   Façade reprise de la maquette « Une nuit au Casino » :
   enseigne prune à cadre doré et ampoules, porte en arc doré,
   battants rouges à moulures, plaque dorée « Entrer dans le
   casino », patron en costume rouge et sa bulle de dialogue.
   Le visiteur traverse la rue, puis clique sur la plaque
   (ou appuie sur E devant la porte) : les battants s'ouvrent.
   ========================================================== */
const RUE = { facade: -6, trottoir: 0, route: 9, enFace: 19, largeur: 24 };
const PORTE_CASINO = { L: 3.2, H: 3.6, rayon: 1.6 };
const PHRASE_PATRON = "Bienvenue dans mon casino";

function rue3D(depuis) {
  const g = new THREE.Group();
  const obstacles = [];
  const F = RUE.facade;

  /* ----- Lumières : clair de lune froid, lampadaires chauds ----- */
  g.add(new THREE.HemisphereLight(0x5d6f9a, 0x1a1414, 0.55));
  const lune = new THREE.DirectionalLight(0xaebfe0, 0.35);
  lune.position.set(-12, 22, 14); lune.castShadow = true; lune.shadow.mapSize.set(2048, 2048);
  Object.assign(lune.shadow.camera, { left: -26, right: 26, top: 22, bottom: -22, near: 1, far: 70 });
  g.add(lune);

  /* ----- Sol : trottoirs, bordures, chaussée mouillée ----- */
  const sol = (largeur, profondeur, z, tex, rep, { y = 0, ...opts }) => {
    const t = tex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(largeur, profondeur), new THREE.MeshStandardMaterial({ map: t, ...opts }));
    m.rotation.x = -Math.PI / 2; m.position.set(0, y, z); m.receiveShadow = true; g.add(m);
    return m;
  };
  const texTrottoir = texture("trottoir", 512, 512, dessinerTrottoir);
  const texRoute = texture("asphalte", 1024, 1024, dessinerAsphalte);
  sol(240, RUE.trottoir - F + 4, (F - 4 + RUE.trottoir) / 2, texTrottoir, [20, 2.5], { roughness: 0.7, metalness: 0.1, y: 0.12 });
  sol(240, RUE.route - RUE.trottoir, (RUE.trottoir + RUE.route) / 2, texRoute, [8, 1], { roughness: 0.28, metalness: 0.35 });
  sol(240, RUE.enFace - RUE.route + 6, RUE.route + (RUE.enFace - RUE.route + 6) / 2, texTrottoir, [20, 2], { roughness: 0.7, metalness: 0.1, y: 0.12 });
  const matBordure = matStd(0x6b6b70, { roughness: 0.8 });
  [RUE.trottoir, RUE.route].forEach((z) => boite(240, 0.14, 0.25, matBordure, 0, 0.07, z, g));
  // Marquage au sol : ligne centrale en pointillés et passage piéton devant le casino
  const peinture = new THREE.MeshStandardMaterial({ color: 0xe8e4d8, roughness: 0.6 });
  for (let x = -110; x < 110; x += 4) { const p = boite(2, 0.01, 0.15, peinture, x, 0.006, RUE.route / 2, g); p.receiveShadow = true; }
  for (let x = -2.4; x <= 2.4; x += 0.8) boite(0.45, 0.012, RUE.route - 1.2, peinture, x, 0.007, RUE.route / 2, g);

  /* ----- Le casino ----- */
  const prune = new THREE.MeshStandardMaterial({ color: 0x24142a, roughness: 0.6, metalness: 0.1 });
  const or = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.28 });
  const { L, H, rayon } = PORTE_CASINO;
  const W = 9;  // demi-largeur de la façade
  const HAUT = 10;
  // Mur de façade découpé autour de la porte (l'arc est fermé par la lueur)
  boite(W - L / 2, HAUT, 0.6, prune, -(W + L / 2) / 2, HAUT / 2, F, g);
  boite(W - L / 2, HAUT, 0.6, prune, (W + L / 2) / 2, HAUT / 2, F, g);
  boite(L, HAUT - H - rayon + 0.4, 0.6, prune, 0, (HAUT + H + rayon - 0.4) / 2, F, g);
  boite(2 * W, HAUT, 8, prune, 0, HAUT / 2, F - 4.3, g);
  // Corniche et pilastres dorés
  boite(2 * W + 0.4, 0.35, 0.9, or, 0, HAUT + 0.15, F + 0.1, g);
  [-W + 0.3, -4.2, 4.2, W - 0.3].forEach((x) => boite(0.5, HAUT, 0.2, matStd(0x3a2440, { roughness: 0.5 }), x, HAUT / 2, F + 0.35, g));
  // Lueur dorée derrière la porte, avec l'arc en haut
  const texLueur = texture("lueur-porte", 256, 384, dessinerLueurPorte);
  const lueur = new THREE.Mesh(new THREE.PlaneGeometry(L, H + rayon), new THREE.MeshBasicMaterial({ map: texLueur }));
  lueur.position.set(0, (H + rayon) / 2, F - 0.6); g.add(lueur);
  // Encadrement : montants et arc dorés
  [-1, 1].forEach((s) => boite(0.26, H, 0.4, or, s * (L / 2 + 0.13), H / 2, F + 0.3, g));
  const arc = new THREE.Mesh(new THREE.TorusGeometry(rayon + 0.13, 0.15, 12, 40, Math.PI), or);
  arc.position.set(0, H, F + 0.3); g.add(arc);
  // Tympan (demi-disque) au-dessus des battants : même lueur
  const tympan = new THREE.Mesh(new THREE.CircleGeometry(rayon, 32, 0, Math.PI), new THREE.MeshBasicMaterial({ color: 0xf7b84a }));
  tympan.position.set(0, H, F - 0.05); g.add(tympan);
  // Battants rouges qui pivotent vers l'intérieur
  const battants = [-1, 1].map((s) => {
    const pivot = new THREE.Group(); pivot.position.set(s * L / 2, 0, F + 0.05); g.add(pivot);
    const tex = texture("porte-casino" + s, 256, 576, (c, w, h) => dessinerPorteCasino(c, w, h, s));
    const b = boite(L / 2, H, 0.12, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45, metalness: 0.15 }), -s * L / 4, H / 2, 0, pivot);
    b.castShadow = true;
    return pivot;
  });
  // Plaque dorée cliquable
  const plaque = panneau(texture("plaque", 512, 140, (c, w, h) => dessinerPlaque(c, w, h, false)), 1.9, 0.52, { lum: 0.55, transparent: true });
  plaque.position.set(0, 1.75, F + 0.2); g.add(plaque);
  const lumPlaque = halo(0xffd27a, 2.6, 0.35); lumPlaque.position.set(0, 1.75, F + 0.3); g.add(lumPlaque);

  // Marquise au-dessus de l'entrée, ampoules dessous
  boite(6.4, 0.35, 2.6, matStd(0x1a0d1d, { roughness: 0.5 }), 0, H + rayon + 0.55, F + 1.3, g);
  boite(6.5, 0.12, 2.7, or, 0, H + rayon + 0.32, F + 1.3, g);
  const ampoulesA = new THREE.MeshBasicMaterial({ color: 0xffd27a }), ampoulesB = new THREE.MeshBasicMaterial({ color: 0x5a3a10 });
  const geoAmpoule = new THREE.SphereGeometry(0.075, 10, 8);
  const ampoules = [];
  const poserAmpoule = (x, y, z, i, avecHalo) => {
    const a = new THREE.Mesh(geoAmpoule, i % 2 ? ampoulesA : ampoulesB); a.position.set(x, y, z); g.add(a);
    let h = null;
    if (avecHalo) { h = halo(0xffc970, 0.7, 0.45); h.position.set(x, y, z + 0.05); g.add(h); }
    ampoules.push({ a, h, i });
  };
  for (let k = 0; k <= 16; k++) poserAmpoule(-3.1 + k * 0.3875, H + rayon + 0.2, F + 2.6, k, k % 2 === 0);

  // Enseigne « Une nuit au Casino » cerclée d'ampoules
  const EW = 9.4, EH = 2.5, EY = H + rayon + 2.35;
  const enseigne = panneau(texture("enseigne-casino", 1400, 372, dessinerEnseigneCasino), EW, EH, { lum: 0.95 });
  enseigne.position.set(0, EY, F + 0.4); g.add(enseigne);
  let n = 0;
  const pas = 0.36;
  for (let x = -EW / 2 + 0.25; x <= EW / 2 - 0.2; x += pas) { poserAmpoule(x, EY + EH / 2 + 0.12, F + 0.45, n++, n % 3 === 0); poserAmpoule(x, EY - EH / 2 - 0.12, F + 0.45, n++, n % 3 === 0); }
  for (let y = EY - EH / 2 + 0.2; y <= EY + EH / 2 - 0.1; y += pas) { poserAmpoule(-EW / 2 - 0.12, y, F + 0.45, n++, false); poserAmpoule(EW / 2 + 0.12, y, F + 0.45, n++, false); }
  const lumEnseigne = new THREE.PointLight(0xff9a7a, 1.1, 18, 1.6); lumEnseigne.position.set(0, EY - 0.5, F + 3); g.add(lumEnseigne);
  const lumEntree = new THREE.PointLight(0xffc477, 1.2, 12, 1.8); lumEntree.position.set(0, H + rayon - 0.2, F + 2.2); g.add(lumEntree);
  // Petites fenêtres en arc dorées sur les côtés de la façade
  [-6.6, 6.6].forEach((x) => {
    [2.6, 6.2].forEach((y) => {
      const f = panneau(texture("fenetre-casino", 128, 192, (c, w, h) => { c.fillStyle = radial(c, w / 2, h * 0.6, 4, h * 0.7, [[0, "#ffcf86"], [1, "#6a2a10"]]); c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(60,20,10,.6)"; c.lineWidth = 6; line(c, [[w / 2, 0], [w / 2, h]]); line(c, [[0, h / 2], [w, h / 2]]); }), 1.4, 2.1, { lum: 0.9 });
      f.position.set(x, y, F + 0.31); g.add(f);
      boite(1.65, 0.12, 0.3, or, x, y - 1.1, F + 0.35, g);
    });
  });

  // Tapis rouge, marches et cordons de velours
  const tapis = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 5.6), new THREE.MeshStandardMaterial({ color: 0x8e0000, roughness: 0.95 }));
  tapis.rotation.x = -Math.PI / 2; tapis.position.set(0, 0.135, F + 2.8); tapis.receiveShadow = true; g.add(tapis);
  [-1, 1].forEach((s) => boite(0.06, 0.01, 5.6, or, s * 1.33, 0.14, F + 2.8, g));
  boite(4.2, 0.12, 0.6, matStd(0x2a1a2c, { roughness: 0.6 }), 0, 0.18, F + 0.55, g);
  const potelets = [];
  [-1, 1].forEach((s) => {
    [F + 1.6, F + 3.4, F + 5.2].forEach((z) => {
      const x = s * 1.75;
      const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.95, 10), or); pied.position.set(x, 0.6, z); pied.castShadow = true; g.add(pied);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.05, 16), or); base.position.set(x, 0.15, z); g.add(base);
      const boule = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), or); boule.position.set(x, 1.1, z); g.add(boule);
      potelets.push(new THREE.Vector3(x, 1.02, z));
      obstacles.push({ x0: x - 0.2, x1: x + 0.2, z0: z - 0.2, z1: z + 0.2, h: 1.1 });
    });
  });
  const velours = matStd(0x9a1020, { roughness: 0.7 });
  for (let k = 0; k < potelets.length; k++) {
    if (k % 3 === 2) continue;
    const a = potelets[k], b = potelets[k + 1];
    const courbe = new THREE.QuadraticBezierCurve3(a, new THREE.Vector3((a.x + b.x) / 2, 0.75, (a.z + b.z) / 2), b);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(courbe, 16, 0.035, 8), velours));
  }

  // Le patron, à gauche de l'entrée, et sa bulle de dialogue
  const patron = patron3D();
  patron.position.set(-2.7, 0.12, F + 1.1);
  g.add(patron);
  obstacles.push({ cx: -2.7, cz: F + 1.1, rx: 0.45, rz: 0.4, h: 2 });
  const bulleP = panneau(texture("bulle-patron", 900, 200, (c, w, h) => dessinerBulleParole(c, w, h, `« ${PHRASE_PATRON} »`)), 3.6, 0.8, { basic: true, transparent: true });
  bulleP.position.set(-0.55, 2.75, F + 1.6); bulleP.scale.setScalar(0.001); g.add(bulleP);
  let bulleVisible = false, bulleDepuis = -99;
  function montrerBulle() {
    if (bulleVisible) { bulleDepuis = performance.now() / 1000; return; }
    bulleVisible = true; bulleDepuis = performance.now() / 1000;
    announce(`Le patron : « ${PHRASE_PATRON} ».`);
    anim(450, (k) => bulleP.scale.setScalar(Math.max(0.001, 1 + Math.sin(k * Math.PI) * 0.12 * (1 - k)) * k + 0.001));
  }
  function cacherBulle() {
    if (!bulleVisible) return;
    bulleVisible = false;
    anim(250, (k) => bulleP.scale.setScalar(Math.max(0.001, 1 - k)));
  }

  /* ----- Immeubles voisins et d'en face ----- */
  const immeuble = (x, z, w, h, d, base, graine, versLaRue) => {
    // Façade unie : une couleur, sans fenêtres dessinées
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: base, roughness: 0.85 }));
    m.position.set(x, h / 2, z); m.rotation.y = versLaRue; m.receiveShadow = true; g.add(m);
    boite(w + 0.3, 0.3, d + 0.3, matStd(0x1c1c20), x, h + 0.15, z, g);
    obstacles.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, h });
  };
  immeuble(-15.5, F - 4, 13, 14, 8, "#3a2a28", 11, 0);
  immeuble(-29, F - 4, 13, 18, 8, "#2b2a33", 12, 0);
  immeuble(15.5, F - 4, 13, 16, 8, "#2f2b2a", 13, 0);
  immeuble(29, F - 4, 13, 12, 8, "#352b30", 14, 0);
  [[-24, 15, "#2a2d35"], [-10, 13, "#33292a"], [4, 17, "#2e2a2a"], [18, 14, "#2a2e33"], ].forEach(([x, h, base], i) => immeuble(x, RUE.enFace + 4, 13.6, h, 8, base, 21 + i, Math.PI));

  /* ----- Lampadaires ----- */
  const fonte = matStd(0x1d2126, { metalness: 0.6, roughness: 0.4 });
  const lampes = [];
  [[-9, RUE.trottoir - 0.7, 1], [9, RUE.trottoir - 0.7, 1], [-12, RUE.route + 0.7, -1], [12, RUE.route + 0.7, -1]].forEach(([x, z, s]) => {
    const mat = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 5.2, 10), fonte); mat.position.set(x, 2.6, z); mat.castShadow = true; g.add(mat);
    boite(0.08, 0.08, 1.2, fonte, x, 5.1, z + s * 0.55, g);
    const tete = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 0.3, 12), fonte); tete.position.set(x, 4.95, z + s * 1.1); g.add(tete);
    const ampoule = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), lumineux(0xffe2b0)); ampoule.position.set(x, 4.78, z + s * 1.1); g.add(ampoule);
    const h = halo(0xffd9a0, 2.4, 0.5); h.position.copy(ampoule.position); g.add(h);
    const l = new THREE.PointLight(0xffc98a, 1.0, 14, 1.5); l.position.set(x, 4.6, z + s * 1.1); g.add(l);
    lampes.push(l);
    obstacles.push({ x0: x - 0.2, x1: x + 0.2, z0: z - 0.2, z1: z + 0.2, h: 5 });
  });

  /* ----- Ciel : étoiles et lune ----- */
  const pts = [];
  for (let i = 0; i < 900; i++) {
    const a = rand() * Math.PI * 2, b = 0.12 + rand() * 1.3, r = 90;
    pts.push(Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r);
  }
  const geoEt = new THREE.BufferGeometry(); geoEt.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  const etoiles = new THREE.Points(geoEt, new THREE.PointsMaterial({ color: 0xdfe6ff, size: 0.35, sizeAttenuation: true, fog: false, transparent: true, opacity: 0.85 }));
  g.add(etoiles);
  const luneM = new THREE.Mesh(new THREE.SphereGeometry(3, 24, 16), new THREE.MeshBasicMaterial({ color: 0xf2ecd8, fog: false }));
  luneM.position.set(-40, 48, -60); g.add(luneM);
  const luneH = halo(0xbfd0ff, 26, 0.35); luneH.material.fog = false; luneH.position.copy(luneM.position); g.add(luneH);

  /* ----- Voitures qui passent (s'arrêtent si le visiteur est sur la route) ----- */
  function voiture(couleur, voie, sens, x0) {
    const v = new THREE.Group();
    const carro = new THREE.MeshStandardMaterial({ color: couleur, metalness: 0.7, roughness: 0.3 });
    boite(4.2, 0.6, 1.8, carro, 0, 0.6, 0, v).castShadow = true;
    boite(2.3, 0.55, 1.6, new THREE.MeshStandardMaterial({ color: 0x0c1118, metalness: 0.9, roughness: 0.1 }), -0.2, 1.15, 0, v);
    [[-1.35, -0.85], [-1.35, 0.85], [1.35, -0.85], [1.35, 0.85]].forEach(([x, z]) => {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 16), matStd(0x0c0c0e)); r.rotation.x = Math.PI / 2; r.position.set(x, 0.34, z); v.add(r);
    });
    [-0.6, 0.6].forEach((z) => {
      boite(0.05, 0.14, 0.32, lumineux(0xfff4d6), 2.11, 0.68, z, v);
      const h = halo(0xfff0c8, 1.4, 0.6); h.position.set(2.3, 0.68, z); v.add(h);
      boite(0.05, 0.12, 0.3, lumineux(0xff3030), -2.11, 0.7, z, v);
      const hr = halo(0xff2020, 0.8, 0.5); hr.position.set(-2.25, 0.7, z); v.add(hr);
    });
    const phare = new THREE.SpotLight(0xfff0c8, 1.2, 16, 0.5, 0.6, 1.2); phare.position.set(2.2, 0.7, 0); phare.target.position.set(8, 0, 0); v.add(phare, phare.target);
    v.rotation.y = sens > 0 ? 0 : Math.PI;
    v.position.set(x0, 0, voie);
    g.add(v);
    // La voiture est un obstacle : on ne peut pas lui rentrer dedans
    const o = { x0: 0, x1: 0, z0: voie - 1.0, z1: voie + 1.0, h: 1.4 };
    obstacles.push(o);
    return { v, voie, sens, vitesse: 9, x: x0, o };
  }
  const voitures = [voiture(0x7a1a22, 6.6, 1, -30), voiture(0x1d3550, 2.4, -1, 18)];

  /* ----- Entrée dans le casino ----- */
  const DEVANT = { x: 0, z: F + 1.9 };
  let ouverte = false;
  function entrer() {
    if (ouverte || joueur.bloque) return;
    const d = Math.hypot(joueur.x - DEVANT.x, joueur.z - DEVANT.z);
    if (d > 1.2) {
      // Trop loin : le visiteur s'avance d'abord jusqu'au tapis rouge
      joueur.bloque = true;
      marcherVers(DEVANT.x, DEVANT.z, Math.min(3500, 260 * d), () => { joueur.bloque = false; entrer(); });
      return;
    }
    ouverte = true;
    joueur.bloque = true;
    joueur.ang = Math.PI;
    montrerBulle();
    cine = { pos: new THREE.Vector3(1.8, 2.6, F + 7.5), cible: new THREE.Vector3(0, 2.4, F) };
    announce("Les portes du casino s'ouvrent.");
    anim(300, (k) => { plaque.scale.setScalar(1 - 0.2 * k); plaque.material.opacity = 1 - k; lumPlaque.material.opacity = 0.35 * (1 - k); });
    attendre(250, () => {
      anim(1400, (k, e) => {
        battants[0].rotation.y = 1.5 * e;
        battants[1].rotation.y = -1.5 * e;
        lumEntree.intensity = 1.2 + 1.6 * e;
      }, () => {
        marcherVers(0, F - 1.5, 1300);
        cine = { pos: new THREE.Vector3(0, 2.2, F + 3.2), cible: new THREE.Vector3(0, 2.0, F - 6) };
        attendre(900, () => fondu("#2a1206", () => allerPlaza("rue")));
      });
    });
  }

  const intro = { actif: false };
  const depart = depuis === "casino" ? { x: 0, z: F + 3.2, ang: 0 } : { x: 0, z: RUE.route + 1.6, ang: Math.PI };
  const ville = ajouterVille(g, obstacles);   // îlots, boulevard, stand, véhicules (ville3d.js)

  return {
    solY: villeSol,
    groupe: g, obstacles, plafond: 40, fond: 0x0a0d1a, brume: [30, 95], distCam: 7.5, depart, intro,
    proche() {
      if (ville.enEngin()) return ville.proche();
      if (Math.hypot(joueur.x - DEVANT.x, joueur.z - DEVANT.z) < 2.3) return { label: "Entrer dans le casino", agir: entrer };
      if (Math.hypot(joueur.x - patron.position.x, joueur.z - patron.position.z) < 2.4) return { label: "Saluer le patron", agir: () => { montrerBulle(); say(`Le patron : « ${PHRASE_PATRON}. Les cartes vous attendent à la table. »`, 3600); } };
      return ville.proche();
    },
    get cliquables() { return ouverte || intro.actif || ville.enEngin() ? [] : [{ mesh: plaque, clic: entrer }]; },
    survol(c) {
      const sur = !!c;
      if (sur === plaque.userData.sur) return;
      plaque.userData.sur = sur;
      plaque.material.map = plaque.material.emissiveMap = texture(sur ? "plaque-survol" : "plaque", 512, 140, (cx, w, h) => dessinerPlaque(cx, w, h, sur));
      plaque.material.emissiveIntensity = sur ? 0.9 : 0.55;
      plaque.material.needsUpdate = true;
    },
    enEngin: () => ville.enEngin(),
    carte: true,
    echap: () => { if (ville.enEngin()) ville.descendre(); else if (!intro.actif) entrer(); },
    // Touches propres au vélo (lampe, sonnette) et fenêtre de choix d'équipement : confiées à la ville
    touche: (k, e) => (ville.touche ? ville.touche(k, e) : false),
    toucheModal: (k) => { if (ville.toucheModal) ville.toucheModal(k); },
    update(dt, t) {
      ville.update(dt, t);
      // Ampoules en chenillard
      const pas = Math.floor(t * 6);
      ampoules.forEach((b) => {
        const allumee = (b.i + pas) % 3 !== 0;
        b.a.material = allumee ? ampoulesA : ampoulesB;
        if (b.h) b.h.material.opacity = allumee ? 0.45 : 0.08;
      });
      lumEnseigne.intensity = 1.0 + Math.sin(t * 3) * 0.08;
      lumPlaque.scale.setScalar(2.4 + Math.sin(t * 2.5) * 0.25);
      // Le patron respire et suit le visiteur du regard
      patron.userData.haut.position.y = Math.sin(t * 1.4) * 0.008;
      const vise = Math.atan2(joueur.x - patron.position.x, joueur.z - patron.position.z);
      patron.userData.tete.rotation.y += (Math.max(-0.7, Math.min(0.7, vise)) - patron.userData.tete.rotation.y) * Math.min(1, dt * 3);
      const dPatron = Math.hypot(joueur.x - patron.position.x, joueur.z - patron.position.z);
      if (!intro.actif && dPatron < 6.5) montrerBulle();
      else if (bulleVisible && !ouverte && t - bulleDepuis > 5 && dPatron > 7) cacherBulle();
      // Voitures
      voitures.forEach((c) => {
        const devant = (joueur.x - c.x) * c.sens;
        const surVoie = Math.abs(joueur.z - c.voie) < 1.8 && devant > 2.4 && devant < 11;
        const cible = surVoie && !intro.actif ? 0 : 9;
        c.vitesse += (cible - c.vitesse) * Math.min(1, dt * (cible ? 1.2 : 4));
        c.x += c.sens * c.vitesse * dt;
        if (c.x > 100) c.x = -100; if (c.x < -100) c.x = 100;
        c.v.position.x = c.x;
        c.o.x0 = c.x - 2.2; c.o.x1 = c.x + 2.2;
      });
      lampes.forEach((l, i) => (l.intensity = 1.0 + Math.sin(t * 13 + i * 7) * (i === 2 && Math.sin(t * 0.7) > 0.93 ? 0.4 : 0.01)));
      // Page d'accueil : la caméra tourne lentement devant la façade
      if (intro.actif) {
        const a = Math.sin(t * 0.12) * 0.55;
        cine = { pos: new THREE.Vector3(Math.sin(a) * 15, 4.2 + Math.sin(t * 0.2) * 0.6, F + Math.cos(a) * 15), cible: new THREE.Vector3(0, 4.3, F) };
      }
    },
  };
}

function allerRue(depuis) {
  charger(() => rue3D(depuis));
  refreshHud();
}
