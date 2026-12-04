/* ==========================================================
   PLAZA 3D : la salle de jeu du casino. Table et croupier au
   centre, machines à sous, roulettes, tables de poker, lustres.
   Portes des salles dans les murs (fermées par un laser tant
   qu'on n'a pas la carte), Hall of Fame au fond, sortie vers
   la rue au sud. Sport et Médecine à gauche ; Climat et
   Espace à droite.
   ========================================================== */
const PLAZA = { X: 18, Z: 14, H: 7 };
const TABLE3 = { x: 0, z: 0, rx: 2.8, rz: 1.7, y: 0.95 };
const SIEGE = { x: 0, z: TABLE3.z + TABLE3.rz + 0.55, y: 0.77 };   // place du visiteur au tirage (tabouret, hauteur d'assise)
// Salles de base : deux portes à gauche (ouest), deux à droite (est)
const DOOR_SIDES = { sport: "ouest", medecine: "ouest", climat: "est", espace: "est", ia: "ouest", sciences: "ouest", tech: "sud" };
const PORTE = { L: 2.6, H: 3.4 };
// Portes des salles : position du centre de la porte dans le mur et du point où se tenir devant
const DOORS = THEMES.map((t) => ({ id: t.id, side: DOOR_SIDES[t.id] }));
["ouest", "est"].forEach((side) => {
  const list = DOORS.filter((d) => d.side === side), n = list.length, gap = n >= 3 ? 8 : 10;
  list.forEach((d, i) => {
    const s = side === "ouest" ? -1 : 1;
    Object.assign(d, { x: s * PLAZA.X, z: 1 + (i - (n - 1) / 2) * gap, nx: -s, nz: 0 });
  });
});
DOORS.filter((d) => d.side === "sud").forEach((d) => Object.assign(d, { x: 9, z: PLAZA.Z, nx: 0, nz: -1 }));
// Grande porte d'entrée (depuis la rue), au milieu du mur sud
const ENTREE = { x: 0, z: PLAZA.Z, L: 3.6, H: 4.2, fx: 0, fz: PLAZA.Z - 1.8 };
DOORS.forEach((d) => { d.fx = d.x + d.nx * 1.8; d.fz = d.z + d.nz * 1.8; });
const HALL_DOOR = { id: "hall", x: 0, z: -PLAZA.Z, nx: 0, nz: 1, L: 4, H: 4.4 };
HALL_DOOR.fx = 0; HALL_DOOR.fz = -PLAZA.Z + 2;
const themeOf = (id) => ALL_THEMES.find((t) => t.id === id);
const hasCard = (id) => STATE.cards.includes(id);

/* Mur droit avec ouvertures : axe "x" (mur nord/sud, à z fixe) ou "z" (mur ouest/est, à x fixe) */
function murAvecOuvertures(g, axe, fixe, de, a, ouvertures, mat, H, ep = 0.4) {
  const segs = [];
  let pos = de;
  ouvertures.slice().sort((p, q) => p.c - q.c).forEach((o) => {
    segs.push([pos, o.c - o.L / 2, 0, H]);
    segs.push([o.c - o.L / 2, o.c + o.L / 2, o.H, H]);    // linteau
    pos = o.c + o.L / 2;
  });
  segs.push([pos, a, 0, H]);
  segs.forEach(([s0, s1, y0, y1]) => {
    const long = s1 - s0, c = (s0 + s1) / 2;
    if (long <= 0.01) return;
    const m = axe === "x" ? boite(long, y1 - y0, ep, mat, c, (y0 + y1) / 2, fixe, g) : boite(ep, y1 - y0, long, mat, fixe, (y0 + y1) / 2, c, g);
    m.receiveShadow = true;
    // Répète la texture des panneaux selon la longueur
    if (m.material.map) { m.material = m.material.clone(); m.material.map = m.material.map.clone(); m.material.map.wrapS = THREE.RepeatWrapping; m.material.map.repeat.set(long / 8, 1); m.material.map.needsUpdate = true; }
  });
}

function plaza3D(depuis) {
  const g = new THREE.Group();
  const { X, Z, H } = PLAZA;
  const obstacles = [];

  // Lumières chaudes de casino : ambiance tamisée, lustres, spot sur la table
  g.add(new THREE.HemisphereLight(0xffe2c4, 0x2a1010, 0.62));
  const soleil = new THREE.DirectionalLight(0xffe6c8, 0.4);
  soleil.position.set(6, 16, 8); soleil.castShadow = true;
  soleil.shadow.mapSize.set(2048, 2048);
  Object.assign(soleil.shadow.camera, { left: -20, right: 20, top: 16, bottom: -16, near: 1, far: 40 });
  g.add(soleil);
  const spotTable = new THREE.SpotLight(0xfff1de, 1.6, 14, 0.5, 0.5, 1.2); spotTable.position.set(0, H - 0.2, 0.5); spotTable.target.position.set(0, 0, 0); g.add(spotTable, spotTable.target);

  // Moquette de casino
  const texMoq = texture("moquette", 512, 512, dessinerMoquette).clone();
  texMoq.needsUpdate = true; texMoq.wrapS = texMoq.wrapT = THREE.RepeatWrapping; texMoq.repeat.set(X / 1.5, Z / 1.5);
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, 2 * Z), new THREE.MeshStandardMaterial({ map: texMoq, roughness: 0.95 }));
  sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; g.add(sol);
  // Allée de marbre de l'entrée jusqu'à la table et au Hall of Fame
  const marbre = new THREE.Mesh(new THREE.PlaneGeometry(4, 2 * Z), new THREE.MeshStandardMaterial({
    map: texture("marbre", 256, 1024, (c, w, h) => {
      c.fillStyle = "#e9e2d6"; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(120,100,80,${0.05 + rand() * 0.12})`; c.lineWidth = 1 + rand() * 2; c.beginPath(); let x = rand() * w, y = rand() * h; c.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (rand() - 0.5) * 60; y += rand() * 40; c.lineTo(x, y); } c.stroke(); }
      c.strokeStyle = "rgba(90,70,50,.35)"; c.lineWidth = 2; for (let y = 0; y < h; y += 128) line(c, [[0, y], [w, y]]); line(c, [[w / 2, 0], [w / 2, h]]);
      c.fillStyle = "#c9a24a"; c.fillRect(0, 0, 8, h); c.fillRect(w - 8, 0, 8, h);
    }), roughness: 0.18, metalness: 0.15,
  }));
  marbre.rotation.x = -Math.PI / 2; marbre.position.y = 0.006; marbre.receiveShadow = true; g.add(marbre);
  const rosace = new THREE.Mesh(new THREE.RingGeometry(3.7, 3.9, 64), new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.3 }));
  rosace.rotation.x = -Math.PI / 2; rosace.scale.set(1, 0.68, 1); rosace.position.y = 0.01; g.add(rosace);
  const rond = new THREE.Mesh(new THREE.CircleGeometry(3.7, 64), new THREE.MeshStandardMaterial({ color: 0x2a0c12, roughness: 0.9 }));
  rond.rotation.x = -Math.PI / 2; rond.scale.set(1, 0.68, 1); rond.position.y = 0.008; rond.receiveShadow = true; g.add(rond);

  // Plafond à caissons dorés
  boite(2 * X, 0.2, 2 * Z, matStd(0x1c0d12, { roughness: 0.7 }), 0, H + 0.1, 0, g);
  const orPlafond = new THREE.MeshStandardMaterial({ color: 0xb8923a, metalness: 0.8, roughness: 0.35 });
  for (let x = -X + 4; x < X; x += 4) boite(0.12, 0.18, 2 * Z, orPlafond, x, H - 0.09, 0, g);
  for (let z = -Z + 4; z < Z; z += 4) boite(2 * X, 0.18, 0.12, orPlafond, 0, H - 0.09, z, g);

  // Murs : boiseries et tenture
  const matMur = new THREE.MeshStandardMaterial({ map: texture("boiserie", 1024, 512, dessinerBoiserie), roughness: 0.6, metalness: 0.05 });
  const parSide = (s) => DOORS.filter((d) => d.side === s).map((d) => ({ c: d.z, L: PORTE.L, H: PORTE.H }));
  murAvecOuvertures(g, "z", -X, -Z, Z, parSide("ouest"), matMur, H);
  murAvecOuvertures(g, "z", X, -Z, Z, parSide("est"), matMur, H);
  murAvecOuvertures(g, "x", -Z, -X, X, [{ c: 0, L: HALL_DOOR.L, H: HALL_DOOR.H }], matMur, H);
  murAvecOuvertures(g, "x", Z, -X, X, [{ c: ENTREE.x, L: ENTREE.L, H: ENTREE.H }, ...DOORS.filter((d) => d.side === "sud").map((d) => ({ c: d.x, L: PORTE.L, H: PORTE.H }))], matMur, H);
  obstacles.push({ x0: -X - 2, x1: -X + 0.25, z0: -Z - 2, z1: Z + 2, h: 99 }, { x0: X - 0.25, x1: X + 2, z0: -Z - 2, z1: Z + 2, h: 99 },
    { x0: -X - 2, x1: X + 2, z0: -Z - 2, z1: -Z + 0.25, h: 99 }, { x0: -X - 2, x1: X + 2, z0: Z - 0.25, z1: Z + 2, h: 99 });

  // Corniche dorée en haut des murs
  const corniche = new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 0.85, roughness: 0.3 });
  [[0, -Z + 0.25, 2 * X, 0.12], [0, Z - 0.25, 2 * X, 0.12]].forEach(([x, z, l, e]) => boite(l, 0.22, e, corniche, x, H - 0.3, z, g));
  [-X + 0.25, X - 0.25].forEach((x) => boite(0.12, 0.22, 2 * Z, corniche, x, H - 0.3, 0, g));
  // Appliques murales (halo doré)
  [[-X + 0.3, -10, Math.PI / 2], [-X + 0.3, 11, Math.PI / 2], [X - 0.3, -10, -Math.PI / 2], [X - 0.3, 11, -Math.PI / 2], [-14, -Z + 0.3, 0], [14, -Z + 0.3, 0], [-6, Z - 0.3, Math.PI], [6, Z - 0.3, Math.PI]].forEach(([x, z]) => {
    const ap = sphere(0.12, lumineux(0xffe2b0), x, 3.3, z, g, 12);
    const h = halo(0xffc98a, 1.6, 0.45); h.position.copy(ap.position); g.add(h);
  });

  // Mur du fond : nom du casino et écrans des thèmes
  const titre = panneau(texture("titre-casino", 1024, 160, (c, w, h) => dessinerEnseigne(c, w, h, "Une nuit au Casino", "MUSEUM 2046 · le musée des innovations", "#d9b56a")), 7, 1.1, { lum: 0.9 });
  titre.position.set(0, 6.0, -Z + 0.22); g.add(titre);
  ALL_THEMES.filter((t) => ACTIVE_ROOMS.includes(t.id)).forEach((th, i, arr) => {
    const x = (i < arr.length / 2 ? -1 : 1) * (5.5 + (i % Math.ceil(arr.length / 2)) * 3.6);
    const ecran = panneau(texture("ecran-" + th.id, 320, 240, (c, w, h) => dessinerEcranTheme(c, w, h, th)), 2.6, 1.95, { lum: 0.85 });
    ecran.position.set(x, 3.4, -Z + 0.3); g.add(ecran);
    boite(2.85, 2.2, 0.1, new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 0.85, roughness: 0.3 }), x, 3.4, -Z + 0.24, g);
  });

  /* ----- Porte du Hall of Fame ----- */
  const hallOuvert = hallUnlocked();
  const cadreHall = new THREE.MeshStandardMaterial({ color: PALETTE.champagne, metalness: 0.7, roughness: 0.35 });
  boite(0.25, HALL_DOOR.H + 0.25, 0.5, cadreHall, -HALL_DOOR.L / 2 - 0.12, (HALL_DOOR.H + 0.25) / 2, -Z, g);
  boite(0.25, HALL_DOOR.H + 0.25, 0.5, cadreHall, HALL_DOOR.L / 2 + 0.12, (HALL_DOOR.H + 0.25) / 2, -Z, g);
  boite(HALL_DOOR.L + 0.5, 0.25, 0.5, cadreHall, 0, HALL_DOOR.H + 0.12, -Z, g);
  const fondHall = panneau(texture("fond-hall", 64, 128, (c, w, h) => { c.fillStyle = linear(c, 0, 0, 0, h, [[0, "#3a3220"], [1, "#121008"]]); c.fillRect(0, 0, w, h); }), HALL_DOOR.L, HALL_DOOR.H, { basic: true });
  fondHall.position.set(0, HALL_DOOR.H / 2, -Z - 1.2); g.add(fondHall);
  const enseigneHall = panneau(retexture("enseigne-hall", 768, 160, (c, w, h) => dessinerEnseigne(c, w, h, "HALL OF FAME",
    hallOuvert ? "Salle légendaire ouverte" : `Ouverture après ${ROOMS_TO_UNLOCK} salles visitées (${visitedCount()} / ${THEMES.length})`, "#d9c89a")), 3.6, 0.75, { lum: 0.8 });
  enseigneHall.position.set(0, HALL_DOOR.H + 0.75, -Z + 0.27); g.add(enseigneHall);
  const lasersHall = [];
  if (!hallOuvert) {
    for (let y = 0.6; y < HALL_DOOR.H; y += 0.55) {
      const l = boite(HALL_DOOR.L, 0.03, 0.03, lumineux(PALETTE.laser), 0, y, -Z, g);
      lasersHall.push(l);
    }
  } else {
    const lum = new THREE.PointLight(0xffe2a8, 0.7, 7); lum.position.set(0, 2.5, -Z + 0.8); g.add(lum);
  }

  /* ----- Portes des salles ----- */
  const portes = {};
  DOORS.forEach((d) => {
    const th = themeOf(d.id), col = hexNum(doux(th));
    const p = new THREE.Group();
    p.position.set(d.x, 0, d.z);
    p.rotation.y = Math.atan2(d.nx, d.nz);          // le +z local regarde vers la plaza
    g.add(p);
    // Couloir lumineux derrière la porte
    const fond = panneau(texture("couloir-" + d.id, 64, 128, (c, w, h) => { c.fillStyle = linear(c, 0, 0, 0, h, [[0, mixHex(doux(th), "#000000", 0.55)], [1, "#06080c"]]); c.fillRect(0, 0, w, h); }), PORTE.L, PORTE.H, { basic: true });
    fond.position.set(0, PORTE.H / 2, -2.2); p.add(fond);
    [-1, 1].forEach((s) => boite(0.05, PORTE.H, 2.2, matStd(0x10151c), s * PORTE.L / 2, PORTE.H / 2, -1.1, p));
    const lumCouloir = new THREE.PointLight(col, 0.6, 6); lumCouloir.position.set(0, 2.4, -1); p.add(lumCouloir);
    // Encadrement lumineux à la couleur du thème
    const cadre = lumineux(tube(th));
    boite(0.08, PORTE.H, 0.08, cadre, -PORTE.L / 2 - 0.04, PORTE.H / 2, 0.22, p);
    boite(0.08, PORTE.H, 0.08, cadre, PORTE.L / 2 + 0.04, PORTE.H / 2, 0.22, p);
    boite(PORTE.L + 0.16, 0.08, 0.08, cadre, 0, PORTE.H + 0.04, 0.22, p);
    // Deux battants coulissants en métal brossé
    const matBattant = matStd(0x4a1a20, { metalness: 0.4, roughness: 0.4 });
    [-1, 1].forEach((s) => boite(0.18, PORTE.H + 0.2, 0.3, new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 0.85, roughness: 0.3 }), s * (PORTE.L / 2 + 0.2), (PORTE.H + 0.2) / 2, 0.2, p));
    const battants = [-1, 1].map((s) => {
      const b = new THREE.Group(); b.position.x = s * PORTE.L / 4; p.add(b);
      const m = boite(PORTE.L / 2 - 0.02, PORTE.H, 0.1, matBattant, 0, PORTE.H / 2, 0, b); m.castShadow = true;
      boite(0.04, PORTE.H * 0.7, 0.02, lumineux(tube(th)), -s * (PORTE.L / 4 - 0.12), PORTE.H / 2, 0.06, b);
      return b;
    });
    // Lasers de verrouillage
    const lasers = new THREE.Group(); p.add(lasers);
    for (let y = 0.5; y < PORTE.H; y += 0.6) boite(PORTE.L, 0.025, 0.025, lumineux(PALETTE.laser), 0, y, 0.3, lasers);
    // Lecteur de carte à droite de la porte
    const lecteur = boite(0.28, 0.42, 0.08, matStd(0x0c1016, { metalness: 0.5, roughness: 0.3 }), PORTE.L / 2 + 0.45, 1.35, 0.25, p);
    const voyant = boite(0.18, 0.1, 0.02, lumineux(PALETTE.laser), 0, 0.08, 0.05, lecteur);
    // Enseigne avec le nom de la salle et son statut
    const enseigne = panneau(texture("vide", 4, 4, () => {}), 2.8, 0.6, { lum: 0.85 });
    enseigne.position.set(0, PORTE.H + 0.55, 0.23); p.add(enseigne);
    portes[d.id] = { d, th, p, battants, lasers, lecteur, voyant, enseigne, ouverte: false };
  });

  function refreshDoorStates() {
    Object.values(portes).forEach((v) => {
      const ok = hasCard(v.d.id), vu = STATE.rooms.includes(v.d.id);
      v.locked = !ok;
      v.lasers.visible = !ok;
      v.voyant.material.color.setHex(ok ? 0x7fe0b0 : PALETTE.laser);
      v.enseigne.material.map = v.enseigne.material.emissiveMap = retexture("enseigne-" + v.d.id, 640, 140, (c, w, h) =>
        dessinerEnseigne(c, w, h, v.th.short, ok ? (vu ? "★ Visitée" : "✓ Accès autorisé") : "🔒 Carte requise", doux(v.th, 0.2)));
      v.enseigne.material.needsUpdate = true;
    });
  }
  refreshDoorStates();

  /* ----- Table de jeu et croupier ----- */
  const table = new THREE.Group(); table.position.set(TABLE3.x, 0, TABLE3.z); g.add(table);
  // Feutre : motif du casino, et le logo de La Nuit de l'Info en fond (image chargée puis dessinée)
  const feutreCv = document.createElement("canvas");
  feutreCv.width = 1024; feutreCv.height = Math.round(1024 * TABLE3.rz / TABLE3.rx);
  const feutreCtx = feutreCv.getContext("2d");
  dessinerTapis(feutreCtx, feutreCv.width, feutreCv.height);
  const feutreTex = new THREE.CanvasTexture(feutreCv);
  feutreTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const logoImg = new Image();
  logoImg.onload = () => {
    const taille = feutreCv.height * 0.9;
    feutreCtx.save(); feutreCtx.globalAlpha = 0.3;
    feutreCtx.drawImage(logoImg, (feutreCv.width - taille) / 2, (feutreCv.height - taille) / 2, taille, taille);
    feutreCtx.restore(); feutreTex.needsUpdate = true;
  };
  logoImg.src = LOGO_NUIT;
  const dessus = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshStandardMaterial({ map: feutreTex, roughness: 0.9 }));
  dessus.rotation.x = -Math.PI / 2; dessus.scale.set(TABLE3.rx - 0.15, TABLE3.rz - 0.15, 1); dessus.position.y = TABLE3.y + 0.061; dessus.receiveShadow = true; table.add(dessus);
  const plateau = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.12, 64), matStd(0x262d37, { metalness: 0.6, roughness: 0.35 }));
  plateau.scale.set(TABLE3.rx, 1, TABLE3.rz); plateau.position.y = TABLE3.y; plateau.castShadow = true; plateau.receiveShadow = true; table.add(plateau);
  const rebord = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 10, 80), matStd(PALETTE.champagne, { metalness: 0.75, roughness: 0.3 }));
  rebord.rotation.x = Math.PI / 2; rebord.scale.set(TABLE3.rx, TABLE3.rz, 1); rebord.position.y = TABLE3.y + 0.06; table.add(rebord);
  const haloTable = new THREE.Mesh(new THREE.TorusGeometry(1, 0.02, 6, 80), lumineux(0xd9b56a));
  haloTable.rotation.x = Math.PI / 2; haloTable.scale.set(TABLE3.rx - 0.1, TABLE3.rz - 0.1, 1); haloTable.position.y = TABLE3.y - 0.08; table.add(haloTable);
  const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, TABLE3.y - 0.06, 32), matStd(0x1a2029, { metalness: 0.5, roughness: 0.4 }));
  pied.position.y = (TABLE3.y - 0.06) / 2; pied.castShadow = true; table.add(pied);
  const sabot = boite(0.35, 0.18, 0.5, matStd(0x0f141a, { metalness: 0.4, roughness: 0.3 }), 0.9, TABLE3.y + 0.15, -0.95, table);
  sabot.rotation.y = -0.3;
  obstacles.push({ cx: TABLE3.x, cz: TABLE3.z, rx: TABLE3.rx + 0.1, rz: TABLE3.rz + 0.1, h: 1 });
  // Tabourets autour de la table ; le visiteur s'assoit sur celui du côté des joueurs pendant le tirage
  [[-1.5, SIEGE.z], [0, SIEGE.z], [1.5, SIEGE.z], [-3.3, TABLE3.z], [3.3, TABLE3.z]].forEach(([dx, z]) => {
    const t = tabouret(); t.position.set(TABLE3.x + dx, 0, z); g.add(t);
  });

  let croupier = null;
  if (CROUPIER_COMPLET) {
    croupier = croupier3D();
    croupier.position.set(0, 0, -TABLE3.rz - 0.55);
    croupier.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    g.add(croupier);
    obstacles.push({ x0: -1.2, x1: 1.2, z0: -TABLE3.rz - 1.3, z1: -TABLE3.rz, h: 2 });
  }

  /* ----- Mobilier du casino ----- */
  const animes = [];
  // Machines à sous : contre le mur du fond (de part et d'autre des écrans) et le long du mur sud
  const couleursMachines = [0x8e1a22, 0x1d3a6b, 0x6b4a12, 0x3a1d5a];
  const titres = ["777", "JACKPOT", "2046", "BAR"];
  const machines = [];
  const placerMachine = (x, z, ry, i) => {
    if (DOORS.some((d) => d.side === "sud" && Math.abs(d.x - x) < 2.2 && z > 0)) return;
    const m = machineASous(couleursMachines[i % 4], titres[i % 4], 100 + i);
    poser(g, obstacles, m.groupe, x, z, ry, [0.5, 0.45], 2.2);
    animes.push((dt, t) => m.anime(dt, t));
    machines.push({ m, x, z, ry });
    const tb = tabouret();
    tb.position.set(x + Math.sin(ry) * 0.85, 0, z + Math.cos(ry) * 0.85); g.add(tb);
  };
  let im = 0;
  [-15.6, -14.4, -13.2, -12, 12, 13.2, 14.4, 15.6].forEach((x) => placerMachine(x, -Z + 0.75, 0, im++));
  [-13, -11.8, -10.6, -9.4, -5.6, -4.4, 4.4, 5.6, 9.4, 10.6, 11.8, 13].forEach((x) => placerMachine(x, Z - 0.75, Math.PI, im++));
  // Roulettes et tables de poker
  const roulettes = [];
  [[-9.5, 7.2], [9.5, 7.2]].forEach(([x, z], i) => {
    const r = tableRoulette();
    poser(g, obstacles, r.groupe, x, z, i ? Math.PI : 0, [1.8, 0.95], 1.3);
    animes.push((dt, t) => r.anime(dt, t + i * 5));
    roulettes.push({ r, x, z });
  });
  [[-9.5, -8.4], [9.5, -8.4]].forEach(([x, z]) => {
    const p = tablePoker();
    poser(g, obstacles, p.groupe, x, z, 0, [2.3, 1.5], 1.1);
  });
  // Colonnes
  [[-5.5, -8.5], [5.5, -8.5], [-5.5, 9], [5.5, 9]].forEach(([x, z]) => poser(g, obstacles, colonne(H), x, z, 0, [0.5, 0.5], 99));
  // Lustres de cristal
  [[0, -7.5], [-11, 0.5], [11, 0.5], [0, 8.5]].forEach(([x, z], i) => {
    const l = lustre(H); l.groupe.position.set(x, 0, z); g.add(l.groupe);
    animes.push(l.anime);
    if (i === 1 || i === 2) { const p = new THREE.PointLight(0xffd6a0, 0.8, 16, 1.6); p.position.set(x, H - 2, z); g.add(p); }
  });
  // Figurants : joueurs aux machines, spectateurs aux roulettes
  const figurants = [];
  [[2, 1], [7, 3], [13, 0], [17, 4]].forEach(([k, tenue]) => {
    const mac = machines[k];
    if (!mac) return;
    const f = figurant(tenue);
    f.position.set(mac.x + Math.sin(mac.ry) * 0.85, 0, mac.z + Math.cos(mac.ry) * 0.85); f.rotation.y = mac.ry + Math.PI;
    g.add(f); figurants.push({ f, decal: k * 1.7, mac: mac.m });
  });
  [[-9.5, 6.0, 0, 2], [9.5, 8.4, Math.PI, 3], [-8.4, 6.1, -0.3, 4]].forEach(([x, z, ry, tenue]) => {
    const f = figurant(tenue); f.position.set(x, 0, z); f.rotation.y = ry + Math.PI; g.add(f);
    obstacles.push({ cx: x, cz: z, rx: 0.35, rz: 0.35, h: 1.8 });
    figurants.push({ f, spectateur: true, decal: x });
  });
  // Un serveur qui fait le tour de la salle avec son plateau (s'arrête devant le visiteur)
  const serveur = visiteur3D({ veste: 0xf2f0ea, pant: 0x15161a, peau: 0xb98060, chev: 0x1a1210, badge: false });
  const plateauS = cyl(0.22, 0.22, 0.02, CHROME(), 0, -0.64, 0.12, serveur.userData.bd, 20);
  [-0.07, 0.07].forEach((x) => cyl(0.03, 0.025, 0.14, VERRE(), x, -0.56, 0.12, serveur.userData.bd, 10));
  void plateauS;
  g.add(serveur);
  const tour = { a: 0, rx: 7, rz: 4.8 };

  /* ----- Grande porte vers la rue (mur sud) ----- */
  const orE = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.28 });
  [-1, 1].forEach((s) => boite(0.3, ENTREE.H + 0.3, 0.5, orE, s * (ENTREE.L / 2 + 0.15), (ENTREE.H + 0.3) / 2, Z - 0.1, g));
  boite(ENTREE.L + 0.6, 0.3, 0.5, orE, 0, ENTREE.H + 0.15, Z - 0.1, g);
  const nuit = panneau(texture("nuit-dehors", 128, 160, (c, w, h) => { c.fillStyle = linear(c, 0, 0, 0, h, [[0, "#0a1024"], [0.7, "#1a1a2a"], [1, "#2a2420"]]); c.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) { c.fillStyle = "rgba(255,255,255,.7)"; c.fillRect(rand() * w, rand() * h * 0.5, 1.5, 1.5); } c.fillStyle = "rgba(255,200,120,.5)"; circ(c, w * 0.2, h * 0.62, 6); c.fill(); circ(c, w * 0.85, h * 0.6, 5); c.fill(); }), ENTREE.L, ENTREE.H, { basic: true });
  nuit.position.set(0, ENTREE.H / 2, Z + 0.6); nuit.rotation.y = Math.PI; g.add(nuit);
  [-1, 1].forEach((s) => {
    const tex = texture("porte-casino" + s, 256, 576, (c, w, h) => dessinerPorteCasino(c, w, h, s));
    const b = boite(ENTREE.L / 2, ENTREE.H, 0.1, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 }), s * (ENTREE.L / 2 + 0.05), ENTREE.H / 2, Z - 0.75 - ENTREE.L / 4, g);
    b.rotation.y = s * Math.PI / 2;
  });
  const enseigneSortie = panneau(texture("enseigne-rue", 640, 140, (c, w, h) => dessinerEnseigne(c, w, h, "SORTIE", "Retour dans la rue", "#d9b56a")), 2.4, 0.52, { lum: 0.85 });
  enseigneSortie.position.set(0, ENTREE.H + 0.75, Z - 0.37); enseigneSortie.rotation.y = Math.PI; g.add(enseigneSortie);
  const tapisRouge = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4), new THREE.MeshStandardMaterial({ color: 0x8e0000, roughness: 0.95 }));
  tapisRouge.rotation.x = -Math.PI / 2; tapisRouge.position.set(0, 0.012, Z - 2); g.add(tapisRouge);

  function sortirRue() {
    joueur.bloque = true;
    marcherVers(0, Z + 0.5, 900);
    cine = { pos: new THREE.Vector3(0, 3, Z - 6), cible: new THREE.Vector3(0, 1.8, Z + 2) };
    attendre(650, () => fondu("#0a0d1a", () => allerRue("casino")));
  }

  /* ----- Visiteur : réapparaît devant la porte d'où il revient ----- */
  const back = depuis === "hall" ? HALL_DOOR : DOORS.find((d) => d.id === depuis);
  const depart = back ? { x: back.fx + back.nx * 0.6, z: back.fz + back.nz * 0.6, ang: Math.atan2(back.nx, back.nz) } : { x: 0, z: Z - 4.5, ang: Math.PI };

  /* ----- Tirage des cartes à la table ----- */
  let tirage = null;
  let carteTenue = null;
  const geoCarte = new THREE.PlaneGeometry(0.5, 0.73);
  function faireCarte(th) {
    const grp = new THREE.Group();
    const dos = new THREE.Mesh(geoCarte, new THREE.MeshStandardMaterial({ map: texture("dos-carte", 220, 320, dessinerDosCarte), roughness: 0.5, emissive: 0xffffff, emissiveMap: texture("dos-carte", 220, 320, dessinerDosCarte), emissiveIntensity: 0.3 }));
    dos.rotation.x = -Math.PI / 2;
    const tf = texture("face-" + th.id, 220, 320, (c, w, h) => dessinerFaceCarte(c, w, h, th));
    const face = new THREE.Mesh(geoCarte, new THREE.MeshStandardMaterial({ map: tf, roughness: 0.5, emissive: 0xffffff, emissiveMap: tf, emissiveIntensity: 0.35 }));
    face.rotation.set(Math.PI / 2, 0, Math.PI);
    face.position.y = -0.002;
    grp.add(dos, face);
    grp.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    return grp;
  }

  function demarrerTirage() {
    const dispo = THEMES.filter((t) => !hasCard(t.id));
    if (!dispo.length) return say(`Vous avez déjà toutes les cartes : ouvrez les ${THEMES.length} salles !`);
    const n = Math.min(3, dispo.length);
    const choix = melanger(dispo).slice(0, n);
    joueur.bloque = true;
    joueur.ang = Math.atan2(TABLE3.x - joueur.x, TABLE3.z - joueur.z);
    cine = { pos: new THREE.Vector3(0, 3.0, 3.6), cible: new THREE.Vector3(0, 0.95, 0.15) };
    // Le visiteur s'assoit sur le tabouret face au croupier
    joueur.x = SIEGE.x; joueur.z = SIEGE.z;
    joueur.assis = { y: SIEGE.y - 0.82 };
    joueurMesh.visible = true;
    $("tirage").hidden = false;
    $("tirageTitre").textContent = `Le croupier distribue ${n > 1 ? n + " cartes" : "la dernière carte"}`;
    $("tirageAide").textContent = n > 1 ? `Clic ou touches 1 à ${n} · flèches puis E · Échap pour reculer` : "Clic ou touche 1 · Échap pour reculer";
    tirage = { etape: "donne", cartes: [], focus: -1 };
    choix.forEach((th, i) => {
      const c = faireCarte(th);
      const cible = new THREE.Vector3((i - (n - 1) / 2) * 0.8, TABLE3.y + 0.075, 0.75);
      c.position.set(0.4 * (i % 2 ? 1 : -1), 1.25, -TABLE3.rz - 0.1);
      c.rotation.y = 0.6;
      c.visible = false;
      g.add(c);
      const carte = { th, grp: c, cible, i };
      tirage.cartes.push(carte);
      attendre(300 + i * 260, () => {
        c.visible = true;
        tirage && (tirage.geste = { bras: i % 2 });
        const p0 = c.position.clone();
        anim(480, (k, e) => {
          c.position.lerpVectors(p0, cible, e);
          c.position.y += Math.sin(k * Math.PI) * 0.35;
          c.rotation.y = 0.6 * (1 - e) + (i - (n - 1) / 2) * -0.05 * e;
        });
      });
    });
    attendre(300 + n * 260 + 520, () => { if (tirage) { tirage.etape = "choix"; tirage.geste = null; announce("Cartes sur la table. Choisissez une carte."); } });
    announce("Le croupier distribue des cartes face cachée.");
  }

  function focusCarte(i) {
    if (!tirage || tirage.etape !== "choix") return;
    tirage.focus = i;
    tirage.cartes.forEach((c, k) => {
      const y0 = c.grp.position.y, y1 = c.cible.y + (k === i ? 0.12 : 0);
      anim(140, (q) => { c.grp.position.y = y0 + (y1 - y0) * q; });
    });
  }

  function choisirCarte(i) {
    if (!tirage || tirage.etape !== "choix" || !tirage.cartes[i]) return;
    tirage.etape = "retourne";
    const c = tirage.cartes[i];
    tirage.cartes.forEach((o) => {
      if (o === c) return;
      const p0 = o.grp.position.clone();
      anim(380, (k) => { o.grp.position.set(p0.x * (1 - k * 0.3), p0.y, p0.z - k * 1.2); o.grp.scale.setScalar(1 - k); }, () => g.remove(o.grp));
    });
    // La carte se soulève, se retourne et se présente face au visiteur
    const p0 = c.grp.position.clone(), p1 = new THREE.Vector3(0, 1.75, 1.45);
    anim(750, (k, e) => {
      c.grp.position.lerpVectors(p0, p1, e);
      c.grp.rotation.set(1.15 * e, 0, Math.PI * e);
      c.grp.scale.setScalar(1 + 0.6 * e);
    });
    discoverCard(c.th.id);
    refreshDoorStates();
    montrerGuide(c.th.id);
    $("tirageTitre").textContent = `Carte obtenue : ${c.th.name}`;
    $("tirageAide").textContent = `+${REWARD_CARD} jeton · la porte « ${c.th.short} » est déverrouillée`;
    announce(`Carte retournée : ${c.th.name}.`);
    attendre(1900, () => {
      // La carte rejoint la main du visiteur
      const q0 = c.grp.position.clone();
      joueurMesh.visible = true;
      cine = null;
      anim(450, (k, e) => {
        const main = new THREE.Vector3(joueur.x + Math.sin(joueur.ang + 0.6) * 0.4, 1.0, joueur.z + Math.cos(joueur.ang + 0.6) * 0.4);
        c.grp.position.lerpVectors(q0, main, e);
        c.grp.scale.setScalar(1.6 - 1.2 * e);
      }, () => {
        g.remove(c.grp);
        if (carteTenue) joueurMesh.userData.main.remove(carteTenue);
        carteTenue = faireCarte(c.th);
        carteTenue.scale.setScalar(0.45);
        carteTenue.position.set(0, -0.72, 0.1);
        carteTenue.rotation.set(-Math.PI / 2 + 0.3, 0, Math.PI);
        joueurMesh.userData.main.add(carteTenue);
        carteTenue.userData.id = c.th.id;
        finirTirage();
        say(`Carte « ${c.th.name} » obtenue ! Allez à sa porte et appuyez sur E.`, 3800);
      });
    });
  }

  function finirTirage() {
    if (tirage) tirage.cartes.forEach((o) => { if (o.grp.parent && tirage.etape !== "retourne") g.remove(o.grp); });
    tirage = null;
    $("tirage").hidden = true;
    joueur.assis = null; joueur.z = SIEGE.z + 0.7;   // il se relève, un pas en arrière
    joueurMesh.visible = true;
    cine = null;
    joueur.bloque = false;
  }
  function annulerTirage() {
    if (!tirage || tirage.etape === "retourne") return;
    tirage.cartes.forEach((o) => g.remove(o.grp));
    tirage.etape = "annule";
    finirTirage();
  }

  /* ----- Entrée dans une salle : carte au lecteur, battants qui s'ouvrent, on avance dans le couloir ----- */
  // Chemin au sol : chevrons lumineux de la table jusqu'à la porte de la salle tirée
  let guideGrp = null;
  function retirerGuide() { if (guideGrp) { g.remove(guideGrp); guideGrp = null; } }
  function montrerGuide(idSalle) {
    retirerGuide();
    const d = DOORS.find((o) => o.id === idSalle); if (!d) return;
    const coul = hexNum(doux(themeOf(idSalle), 0.2));
    const a = new THREE.Vector2(TABLE3.x, TABLE3.z), b = new THREE.Vector2(d.fx, d.fz);
    const len = a.distanceTo(b), dir = b.clone().sub(a).normalize();
    guideGrp = new THREE.Group(); g.add(guideGrp);
    for (let s = 2.6; s < len - 1.2; s += 0.9) {
      const p = a.clone().addScaledVector(dir, s);
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.5), new THREE.MeshBasicMaterial({ color: coul, transparent: true, opacity: 0.8 }));
      m.position.set(p.x, 0.03, p.y); m.rotation.y = Math.atan2(dir.x, dir.y); m.userData.s = s; guideGrp.add(m);
    }
  }
  function entrer(d) {
    retirerGuide();
    const v = portes[d.id];
    if (v.locked) {
      say(`Il faut la carte « ${v.th.name} » : tirez-la auprès du croupier.`);
      anim(320, (k) => { const s = Math.sin(k * Math.PI * 6) * 0.05 * (1 - k); v.battants.forEach((b, i) => (b.position.x = (i ? 1 : -1) * PORTE.L / 4 + s)); });
      v.lasers.children.forEach((l) => anim(320, (k) => { l.visible = Math.floor(k * 8) % 2 === 0; }, () => (l.visible = true)));
      return;
    }
    joueur.bloque = true;
    joueur.ang = Math.atan2(-d.nx, -d.nz);
    announce(`Ouverture de la salle ${v.th.name}…`);
    // Plan de caméra derrière le visiteur, face à la porte
    cine = { pos: new THREE.Vector3(d.fx + d.nx * 4.5, 3.0, d.fz + d.nz * 4.5), cible: new THREE.Vector3(d.x, 1.6, d.z) };
    // La carte vole jusqu'au lecteur
    const carte = faireCarte(v.th);
    carte.scale.setScalar(0.5);
    const lecteurPos = new THREE.Vector3(); v.lecteur.getWorldPosition(lecteurPos);
    const p0 = new THREE.Vector3(joueur.x, 1.1, joueur.z);
    carte.position.copy(p0); g.add(carte);
    if (carteTenue) { joueurMesh.userData.main.remove(carteTenue); carteTenue = null; }
    anim(450, (k, e) => { carte.position.lerpVectors(p0, lecteurPos, e); carte.rotation.set(-1.2 * e, Math.atan2(d.nx, d.nz), 0); carte.scale.setScalar(0.5 - 0.3 * e); }, () => {
      g.remove(carte);
      v.voyant.material.color.setHex(0x7fe0b0);
      // Les battants coulissent dans le mur
      anim(650, (k, e) => v.battants.forEach((b, i) => (b.position.x = (i ? 1 : -1) * (PORTE.L / 4 + (PORTE.L / 2) * e))), () => {
        marcherVers(d.fx, d.fz, 350, () => marcherVers(d.x - d.nx * 1.8, d.z - d.nz * 1.8, 900));
        cine.cible.set(d.x - d.nx * 2, 1.6, d.z - d.nz * 2);
        attendre(900, () => fondu(mixHex(doux(v.th), "#000000", 0.6), () => entrerSalle(d.id)));
      });
    });
  }

  function entrerHall() {
    if (!hallUnlocked()) return say(`Fermée : visitez ${ROOMS_TO_UNLOCK} salles sur ${THEMES.length} pour l'ouvrir.`);
    joueur.bloque = true;
    marcherVers(0, -Z - 0.5, 1100);
    cine = { pos: new THREE.Vector3(0, 3.2, -Z + 6), cible: new THREE.Vector3(0, 2, -Z - 2) };
    attendre(700, () => fondu("#1b160c", () => charger(hall3D, { x: 0, z: HALL3.Z - 2, ang: Math.PI })));
  }

  const proche = () => {
    const dist = (x, z) => Math.hypot(joueur.x - x, joueur.z - z);
    if (dist(HALL_DOOR.fx, HALL_DOOR.fz) < 2.2) return { label: hallUnlocked() ? "Entrer dans le Hall of Fame" : "Hall of Fame (fermé)", agir: entrerHall };
    for (const d of DOORS) if (dist(d.fx, d.fz) < 2) {
      const th = themeOf(d.id);
      return { label: hasCard(d.id) ? `Badger la carte : ${th.name}` : `Verrouillée : carte « ${th.short} » requise`, agir: () => entrer(d) };
    }
    const nx = (joueur.x - TABLE3.x) / (TABLE3.rx + 1.3), nz = (joueur.z - TABLE3.z) / (TABLE3.rz + 1.3);
    if (nx * nx + nz * nz < 1) return { label: "Parler au croupier", agir: demarrerTirage };
    if (dist(ENTREE.fx, ENTREE.fz) < 1.8) return { label: "Sortir dans la rue", agir: sortirRue };
    for (const ro of roulettes) if (dist(ro.x, ro.z) < 2.6) return { label: "Jouer à la roulette : 1 logo de la Nuit de l'Info", agir: () => ouvrirRoulette(ro.r, joueur) };
    for (const mac of machines) if (dist(mac.x + Math.sin(mac.ry) * 1.1, mac.z + Math.cos(mac.ry) * 1.1) < 0.9) return { label: "Tirer le levier (pour le plaisir, sans jetons)", agir: () => { mac.m.lancer(); anim(500, (k) => (mac.m.levier.rotation.x = Math.sin(k * Math.PI) * 1.1)); } };
    return null;
  };

  return {
    groupe: g, obstacles, plafond: H, depart: depart, fond: 0x120a0c, brume: [26, 70],
    proche,
    refreshDoorStates,
    get cliquables() {
      return tirage && tirage.etape === "choix" ? tirage.cartes.map((c) => ({ mesh: c.grp, carte: c, clic: () => choisirCarte(c.i) })) : [];
    },
    survol(c) { if (tirage && tirage.etape === "choix") { const i = c ? c.carte.i : -1; if (i !== tirage.focus && i >= 0) focusCarte(i); } },
    touche(k) {
      if (!tirage) return false;
      if (k === "escape") { annulerTirage(); return true; }
      if (tirage.etape !== "choix") return true;
      const n = tirage.cartes.length;
      if (["1", "2", "3"].includes(k) && +k <= n) choisirCarte(+k - 1);
      else if (["arrowright", "d"].includes(k)) focusCarte(tirage.focus < 0 ? 0 : (tirage.focus + 1) % n);
      else if (["arrowleft", "q", "a"].includes(k)) focusCarte(tirage.focus < 0 ? n - 1 : (tirage.focus + n - 1) % n);
      else if ((k === "e" || k === "enter") && tirage.focus >= 0) choisirCarte(tirage.focus);
      return true;
    },
    toucheModal(k) { if (estOuvertRoulette()) toucheRoulette(k); },
    update(dt, t) {
      majRoulette(t);
      if (croupier) animerCroupier(croupier, t, tirage && tirage.geste);
      if (guideGrp) guideGrp.children.forEach((m) => { m.material.opacity = 0.25 + 0.6 * Math.max(0, Math.sin(t * 3.2 - m.userData.s * 1.4)); });
      lasersHall.forEach((l, i) => (l.scale.y = 1 + Math.sin(t * 6 + i) * 0.3));
      Object.values(portes).forEach((v) => v.lasers.children.forEach((l, i) => (l.scale.y = 1 + Math.sin(t * 7 + i) * 0.4)));
      haloTable.material.color.setHSL(0.12, 0.6, 0.6 + Math.sin(t * 1.5) * 0.08);
      animes.forEach((f) => f(dt, t));
      figurants.forEach((o) => {
        if (o.spectateur) { o.f.userData.tete.rotation.y = Math.sin(t * 0.6 + o.decal) * 0.3; o.f.userData.haut.position.y = Math.sin(t * 2 + o.decal) * 0.006; return; }
        animerJoueurMachine(o.f, t, o.decal);
        if ((t + o.decal) % 6 < dt * 1.5) o.mac.lancer();
      });
      // Le serveur fait le tour de la table ; il attend si le visiteur est juste devant lui
      const px = Math.cos(tour.a) * tour.rx, pz = Math.sin(tour.a) * tour.rz;
      const nx2 = Math.cos(tour.a + 0.05) * tour.rx, nz2 = Math.sin(tour.a + 0.05) * tour.rz;
      const bloque = Math.hypot(joueur.x - nx2, joueur.z - nz2) < 1.3;
      if (!bloque) tour.a += dt * 0.11;
      serveur.position.set(px, 0, pz);
      serveur.rotation.y = Math.atan2(nx2 - px, nz2 - pz);
      animerPas(serveur, !bloque, t, 1.6, dt);
      serveur.userData.bd.rotation.x = -1.35;
    },
    quitter() { $("tirage").hidden = true; if (estOuvertRoulette()) { partieRoulette.r.enJeu = false; partieRoulette = null; cine = null; $("roulette").hidden = true; } },
  };
}

// Mélange de Fisher-Yates
function melanger(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function allerPlaza(depuis) {
  charger(() => plaza3D(depuis));
  refreshHud();
}
