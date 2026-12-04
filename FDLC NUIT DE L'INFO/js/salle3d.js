/* ==========================================================
   SALLE THÉMATIQUE 3D : murs et sol aux couleurs du thème
   (adoucies), tableaux au mur avec nos dessins ART, spots,
   hologramme du thème au centre, sortie au sud.
   E ou clic sur un tableau : cartel détaillé (#exhibitModal).
   ========================================================== */
const SALLE = { X: 10, Z: 8, H: 6 };

// Emplacements des tableaux : mur du fond, puis murs gauche et droit
function placesTableaux(n) {
  const { X, Z } = SALLE;
  const places = [
    { x: 0, z: -Z + 0.22, ang: 0 },
    { x: -X + 0.22, z: -2, ang: Math.PI / 2 },
    { x: X - 0.22, z: -2, ang: -Math.PI / 2 },
    { x: -5.5, z: -Z + 0.22, ang: 0 },
    { x: 5.5, z: -Z + 0.22, ang: 0 },
  ];
  return places.slice(0, n);
}

/* Fiche d'un objet : texte complet, lecture audio, test de l'invention */
let voixOn = false;
function arreterVoix() { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); voixOn = false; }
function basculerVoix(item) {
  const bouton = $("exmEcouter");
  if (voixOn) { arreterVoix(); bouton.textContent = "▶ Écouter"; return; }
  const u = new SpeechSynthesisUtterance(`${item.name}. ${item.texte || ""}`);
  u.lang = "fr-FR"; u.rate = 0.95;
  const voix = window.speechSynthesis.getVoices().find((v) => v.lang && v.lang.startsWith("fr"));
  if (voix) u.voice = voix;
  u.onend = () => { voixOn = false; bouton.textContent = "▶ Écouter"; };
  window.speechSynthesis.speak(u); voixOn = true; bouton.textContent = "■ Arrêter";
}
// Animation du test : un seul dessin à la fois, arrêté quand la fiche se ferme
let animFrame = 0;
function arreterAnim() { cancelAnimationFrame(animFrame); animFrame = 0; const old = $("exmAnim"); if (old) old.remove(); }
function demarrerAnim(item, vals) {
  arreterAnim();
  const dessin = dessinAnim(item.anim);
  if (!dessin) return;
  const cv = document.createElement("canvas");
  cv.id = "exmAnim"; cv.className = "exm-anim"; cv.width = ANIM_W; cv.height = ANIM_H;
  cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "Animation du test : " + item.test.titre);
  $("exmTest").insertBefore(cv, $("exmCurseurs"));
  const c = cv.getContext("2d"), t0 = performance.now();
  const image = (now) => {
    c.clearRect(0, 0, ANIM_W, ANIM_H);
    dessin(c, ANIM_W, ANIM_H, (now - t0) / 1000, vals);
    if (!REDUCED) animFrame = requestAnimationFrame(image);
  };
  image(t0 + 1500);
  if (!REDUCED) animFrame = requestAnimationFrame(image);
}
function construireTest(item) {
  const t = item.test, box = $("exmCurseurs"), vals = {}, entrees = [];
  $("exmTestTitre").textContent = t.titre;
  box.textContent = "";
  t.curseurs.forEach((c) => {
    vals[c.id] = c.val;
    const ligne = document.createElement("label"); ligne.className = "exm-curseur";
    const nom = document.createElement("span"); nom.textContent = c.nom;
    const val = document.createElement("b");
    const input = document.createElement("input");
    input.type = "range"; input.min = c.min; input.max = c.max; input.step = (c.max - c.min) > 50 ? 1 : 0.5; input.value = c.val;
    input.addEventListener("input", () => { vals[c.id] = Number(input.value); majTest(); });
    ligne.append(nom, val, input); box.appendChild(ligne);
    entrees.push({ c, val, input });
  });
  function majTest() {
    entrees.forEach(({ c, val, input }) => { val.textContent = input.value + (c.unite ? " " + c.unite : ""); });
    $("exmTestRes").textContent = t.resultat(vals);
  }
  majTest();
  demarrerAnim(item, vals);
}
function remplirOutils(item) {
  $("exmTexte").textContent = item.texte || "";
  const ecouter = $("exmEcouter"), bouton = $("exmTesterBtn"), zone = $("exmTest");
  arreterVoix();
  ecouter.textContent = "▶ Écouter";
  ecouter.hidden = !("speechSynthesis" in window);
  ecouter.onclick = () => basculerVoix(item);
  zone.hidden = true;
  arreterAnim();
  bouton.hidden = !item.test;
  bouton.textContent = item.test ? "Tester : " + item.test.titre : "";
  bouton.onclick = () => { zone.hidden = !zone.hidden; if (zone.hidden) arreterAnim(); else construireTest(item); };
}

function salle3D(id) {
  const th = themeOf(id), room = ROOMS[id], items = room.items;
  const { X, Z, H } = SALLE;
  const g = new THREE.Group();
  const obstacles = [];
  const coul = doux(th), coulN = hexNum(coul);

  // Lumières
  g.add(new THREE.HemisphereLight(0xeef2f8, 0x2a2f38, 0.95));
  const haut = new THREE.DirectionalLight(0xffffff, 0.35);
  haut.position.set(3, 12, 6); haut.castShadow = true; haut.shadow.mapSize.set(1024, 1024);
  Object.assign(haut.shadow.camera, { left: -10, right: 10, top: 8, bottom: -8 });
  g.add(haut);
  const ambiance = new THREE.PointLight(coulN, 0.35, 14); ambiance.position.set(0, 3.5, 0); g.add(ambiance);

  // Sol : damier du thème, adouci vers le graphite
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, 2 * Z), new THREE.MeshStandardMaterial({
    map: texture("sol-" + id, 1024, 768, (c, w, h) => dessinerSol(c, w, h, 16, mixHex(th.floorB, PALETTE.sol, 0.45), hexA(coul, 0.18))),
    roughness: 0.5, metalness: 0.25,
  }));
  sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; g.add(sol);
  boite(2 * X, 0.2, 2 * Z, matStd(mixHex(th.wallTop, '#ffffff', 0.12)), 0, H + 0.1, 0, g);
  for (let x = -6; x <= 6; x += 6) for (const z of [-4, 2]) boite(3.2, 0.05, 1, lumineux(id === "espace" ? 0x3a4560 : 0xdde9f4), x, H - 0.02, z, g);

  // Murs : panneaux teintés par le thème
  const matMur = new THREE.MeshStandardMaterial({ map: texture("mur-" + id, 1024, 512, (c, w, h) => dessinerMur(c, w, h, mixHex(th.wallTop, "#7d8794", 0.55))), roughness: 0.8 });
  murAvecOuvertures(g, "z", -X, -Z, Z, [], matMur, H);
  murAvecOuvertures(g, "z", X, -Z, Z, [], matMur, H);
  murAvecOuvertures(g, "x", -Z, -X, X, [], matMur, H);
  murAvecOuvertures(g, "x", Z, -X, X, [{ c: 0, L: PORTE.L, H: PORTE.H }], matMur, H);
  obstacles.push({ x0: -X - 2, x1: -X + 0.25, z0: -Z - 2, z1: Z + 2, h: 99 }, { x0: X - 0.25, x1: X + 2, z0: -Z - 2, z1: Z + 2, h: 99 },
    { x0: -X - 2, x1: X + 2, z0: -Z - 2, z1: -Z + 0.25, h: 99 }, { x0: -X - 2, x1: X + 2, z0: Z - 0.25, z1: Z + 2, h: 99 });
  const bande = lumineux(tube(th));
  [[0, -Z + 0.22, 2 * X, 0.05], [0, Z - 0.22, 2 * X, 0.05]].forEach(([x, z, l, e]) => { boite(l, 0.05, e, bande, x, H - 0.5, z, g); boite(l, 0.035, e, bande, x, 0.05, z, g); });
  [-X + 0.22, X - 0.22].forEach((x) => { boite(0.05, 0.05, 2 * Z, bande, x, H - 0.5, 0, g); boite(0.05, 0.035, 2 * Z, bande, x, 0.05, 0, g); });

  // Titre de la salle au-dessus du tableau du fond
  const titre = panneau(texture("titre-" + id, 1024, 170, (c, w, h) => dessinerEnseigne(c, w, h, room.title, th.subtitle, coul)), 5.2, 0.86, { lum: 0.85 });
  titre.position.set(0, 4.75, -Z + 0.23); g.add(titre);

  // Sortie : porte ouverte sur la plaza, encadrement vert pâle
  const vert = 0x8fe3bd;
  const fond = panneau(texture("sortie-fond", 64, 128, (c, w, h) => { c.fillStyle = linear(c, 0, 0, 0, h, [[0, "#2a3440"], [1, "#0d1117"]]); c.fillRect(0, 0, w, h); }), PORTE.L, PORTE.H, { basic: true });
  fond.position.set(0, PORTE.H / 2, Z + 1.5); fond.rotation.y = Math.PI; g.add(fond);
  [-1, 1].forEach((s) => boite(0.07, PORTE.H, 0.07, lumineux(vert), s * (PORTE.L / 2 + 0.04), PORTE.H / 2, Z - 0.22, g));
  boite(PORTE.L + 0.15, 0.07, 0.07, lumineux(vert), 0, PORTE.H + 0.04, Z - 0.22, g);
  const sortie = panneau(texture("sortie", 400, 110, (c, w, h) => dessinerEnseigne(c, w, h, "SORTIE", null, "#8fe3bd")), 1.4, 0.38, { lum: 0.9 });
  sortie.position.set(0, PORTE.H + 0.4, Z - 0.23); sortie.rotation.y = Math.PI; g.add(sortie);
  const SORTIE = { x: 0, z: Z - 1.6 };

  // Tableaux
  const tableaux = placesTableaux(items.length).map((pl, i) => {
    const item = items[i];
    const t = new THREE.Group(); t.position.set(pl.x, 2.3, pl.z); t.rotation.y = pl.ang; g.add(t);
    const cadre = boite(2.0, 1.55, 0.08, matStd(PALETTE.champagne, { metalness: 0.7, roughness: 0.35 }), 0, 0, 0.04, t);
    cadre.castShadow = true;
    const toile = panneau(texture(`tableau-${id}-${i}`, 560, 420, (c, w, h) => dessinerTableau(c, w, h, item, th)), 1.8, 1.35, { lum: 0.35 });
    toile.position.z = 0.09; t.add(toile);
    const liseré = boite(2.08, 1.63, 0.02, lumineux(tube(th)), 0, 0, 0.005, t);
    void liseré;
    const cartel = panneau(retexture(`cartel-${id}-${i}`, 640, 120, (c, w, h) => dessinerCartel(c, w, h, i + 1, item, th, STATE.seen.includes(`${id}:${i}`))), 1.7, 0.32, { lum: 0.8 });
    cartel.position.set(0, -1.08, 0.06); t.add(cartel);
    // Spot au-dessus du tableau
    const spot = new THREE.SpotLight(0xfff4e4, 1.1, 7, 0.55, 0.6, 1.2);
    spot.position.set(0, 1.9, 1.4); t.add(spot);
    spot.target.position.set(0, 0, 0); t.add(spot.target);
    boite(0.3, 0.08, 0.3, matStd(0x2a313b, { metalness: 0.6 }), 0, 1.95, 1.2, t);
    // Point d'où le regarder
    const fx = pl.x + Math.sin(pl.ang) * 1.8, fz = pl.z + Math.cos(pl.ang) * 1.8;
    const repere = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.42, 40), new THREE.MeshBasicMaterial({ color: coulN, transparent: true, opacity: 0.55 }));
    repere.rotation.x = -Math.PI / 2; repere.position.set(fx, 0.02, fz); g.add(repere);
    return { i, item, t, toile, fx, fz, cartel };
  });

  // Hologramme du thème au centre, sur un socle
  const socle = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, 0.9, 40), matStd(0xdfe4ea, { roughness: 0.4 }));
  socle.position.set(0, 0.45, 0.6); socle.castShadow = true; socle.receiveShadow = true; g.add(socle);
  const anneau = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.025, 8, 48), lumineux(tube(th)));
  anneau.rotation.x = Math.PI / 2; anneau.position.set(0, 0.91, 0.6); g.add(anneau);
  const holoTex = texture("holo-" + id, 256, 256, (c, w, h) => dessinerHolo(c, w, h, id, coul));
  const holo = panneau(holoTex, 1.1, 1.1, { basic: true, additif: true, double: true });
  holo.position.set(0, 1.75, 0.6); g.add(holo);
  const faisceau = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.4, 32, 1, true), new THREE.MeshBasicMaterial({ color: coulN, transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false }));
  faisceau.position.set(0, 1.6, 0.6); g.add(faisceau);
  obstacles.push({ x0: -0.8, x1: 0.8, z0: -0.2, z1: 1.4, h: 1 });

  // Objets en rapport avec le thème (voir decor3d.js)
  const animerDecor = decorSalle(id, g, obstacles, SALLE);
  decorMusee(id, g, obstacles, th, coulN, SALLE);

  /* ----- Cartel détaillé ----- */
  let actif = 0;
  function ouvrir(i) {
    const n = items.length;
    actif = ((i % n) + n) % n;
    const item = items[actif];
    $("exmCard").style.setProperty("--exm-accent", coul);
    const cv = $("exmArtCanvas");
    dessinerTableau(cv.getContext("2d"), cv.width, cv.height, item, th);
    $("exmBadge").textContent = `Tableau ${actif + 1} / ${n}`;
    $("exmTheme").textContent = th.name;
    $("exmTitle").textContent = item.name;
    $("exmMeta").textContent = `${item.date} · ${item.inventors}`;
    $("exmFact").textContent = item.fact;
    remplirOutils(item);
    $("exmImpact").textContent = `Impact : ${item.impact}`;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    if (markSeen(`${id}:${actif}`)) {
      const tb = tableaux[actif];
      tb.cartel.material.map = tb.cartel.material.emissiveMap = retexture(`cartel-${id}-${actif}`, 640, 120, (c, w, h) => dessinerCartel(c, w, h, actif + 1, item, th, true));
      tb.cartel.material.needsUpdate = true;
    }
    announce(`Tableau ${actif + 1} : ${item.name}. ${item.fact}`);
  }
  function fermer() { modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true"); arreterVoix(); arreterAnim(); }
  $("exmClose").onclick = fermer;
  $("exmDone").onclick = fermer;
  $("exmPrev").onclick = () => ouvrir(actif - 1);
  $("exmNext").onclick = () => ouvrir(actif + 1);
  modal.onclick = (e) => { if (e.target === modal) fermer(); };

  function sortir() {
    if (joueur.bloque) return;
    joueur.bloque = true;
    marcherVers(0, Z + 0.8, 800);
    cine = { pos: new THREE.Vector3(0, 3, Z - 5), cible: new THREE.Vector3(0, 1.6, Z + 2) };
    attendre(550, () => fondu("#0d1219", () => allerPlaza(id)));
  }

  discoverRoom(id);
  announce(`Bienvenue dans la salle ${th.name}. ${items.length} tableaux à découvrir.`);

  return {
    groupe: g, obstacles, plafond: H, distCam: 6.5, fond: 0x0b0f15,
    depart: { x: 0, z: Z - 1.8, ang: Math.PI },
    proche() {
      for (const tb of tableaux) if (Math.hypot(joueur.x - tb.fx, joueur.z - tb.fz) < 1.5) return { label: `Tableau ${tb.i + 1} : ${tb.item.name}`, agir: () => ouvrir(tb.i) };
      if (Math.hypot(joueur.x - SORTIE.x, joueur.z - SORTIE.z) < 1.6) return { label: "Retourner dans le hall", agir: sortir };
      return null;
    },
    cliquables: tableaux.map((tb) => ({
      mesh: tb.t,
      clic: () => (Math.hypot(joueur.x - tb.fx, joueur.z - tb.fz) < 5 ? ouvrir(tb.i) : say("Approchez-vous du tableau pour le lire.")),
    })),
    toucheModal(k) {
      if (k === "escape" || k === "e" || k === " ") fermer();
      else if (k === "arrowright" || k === "d") ouvrir(actif + 1);
      else if (k === "arrowleft" || k === "q" || k === "a") ouvrir(actif - 1);
    },
    echap: sortir,
    update(dt, t) {
      holo.rotation.y = t * 0.8;
      holo.position.y = 1.75 + Math.sin(t * 1.6) * 0.06;
      faisceau.material.opacity = 0.07 + Math.sin(t * 2.2) * 0.025;
      animerDecor(dt, t);
    },
    quitter: fermer,
  };
}

function entrerSalle(id) {
  charger(() => salle3D(id));
}

/* Finitions de musée, communes à toutes les salles : plafond à caissons, corniche, lambris,
   pilastres, banquettes, tapis au sol et appliques. Même esprit que le casino. */
function decorMusee(id, g, obstacles, th, coulN, S) {
  const { X, Z, H } = S;
  const boisC = mixHex(th.darkHex, "#000000", 0.2);
  const matBois = matStd(boisC, { roughness: 0.55, metalness: 0.1 });
  const matCrem = matStd(mixHex(th.wallTop, "#f2ead8", 0.4), { roughness: 0.5 });
  const matPierre = matStd(mixHex(th.wallTop, "#e6dfcf", 0.55), { roughness: 0.45 });
  const matLaiton = matStd(0xc9a24a, { metalness: 0.85, roughness: 0.3 });

  // Plafond à caissons : poutres croisées et spots encastrés
  for (let z = -Z + 2; z < Z - 1; z += 4) boite(2 * X, 0.28, 0.28, matBois, 0, H - 0.2, z, g);
  for (let x = -X + 2.5; x < X - 1; x += 5) boite(0.28, 0.28, 2 * Z, matBois, x, H - 0.2, 0, g);
  for (let x = -X + 2.5; x < X - 1; x += 5) for (let z = -Z + 2; z < Z - 1; z += 4) {
    cyl(0.2, 0.2, 0.04, lumineux(0xfff1d6), x, H - 0.34, z, g, 16);
  }

  // Corniche sur les quatre murs
  boite(2 * X, 0.35, 0.3, matCrem, 0, H - 0.18, -Z + 0.15, g);
  boite(2 * X, 0.35, 0.3, matCrem, 0, H - 0.18, Z - 0.15, g);
  boite(0.3, 0.35, 2 * Z, matCrem, -X + 0.15, H - 0.18, 0, g);
  boite(0.3, 0.35, 2 * Z, matCrem, X - 0.15, H - 0.18, 0, g);

  // Lambris bas : panneaux sur les murs du fond et des côtés
  boite(2 * X - 0.6, 1.0, 0.08, matBois, 0, 0.5, -Z + 0.22, g);
  boite(0.08, 1.0, 2 * Z - 0.6, matBois, -X + 0.22, 0.5, 0, g);
  boite(0.08, 1.0, 2 * Z - 0.6, matBois, X - 0.22, 0.5, 0, g);
  boite(2 * X - 0.6, 0.06, 0.12, matLaiton, 0, 1.03, -Z + 0.22, g);

  // Pilastres entre les tableaux, avec base et chapiteau
  const pilastre = (x, z) => {
    boite(0.5, H - 0.6, 0.5, matPierre, x, (H - 0.6) / 2, z, g);
    boite(0.66, 0.3, 0.66, matCrem, x, 0.15, z, g);
    boite(0.66, 0.3, 0.66, matCrem, x, H - 0.75, z, g);
    obstacles.push({ x0: x - 0.3, x1: x + 0.3, z0: z - 0.3, z1: z + 0.3, h: H });
  };
  [-7.2, -3.6, 3.6, 7.2].forEach((x) => pilastre(x, -Z + 0.3));
  [-5.2, 1.6].forEach((z) => { pilastre(-X + 0.3, z); pilastre(X - 0.3, z); });

  // Tapis au sol : bordure dorée, losanges dans la couleur du thème
  const tapis = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 7.2), new THREE.MeshStandardMaterial({
    map: texture("tapis-salle-" + id, 512, 320, (c, w, h) => {
      c.fillStyle = mixHex(th.darkHex, "#000000", 0.1); c.fillRect(0, 0, w, h);
      c.strokeStyle = "rgba(217,181,106,.75)"; c.lineWidth = 6; c.strokeRect(14, 14, w - 28, h - 28);
      c.strokeStyle = "rgba(217,181,106,.35)"; c.lineWidth = 2; c.strokeRect(30, 30, w - 60, h - 60);
      c.fillStyle = hexA(coulN ? "#" + coulN.toString(16).padStart(6, "0") : "#ffffff", 0.22);
      for (let x = 60; x < w - 40; x += 46) for (let y = 60; y < h - 40; y += 46) {
        c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x + 12, y); c.lineTo(x, y + 12); c.lineTo(x - 12, y); c.closePath(); c.fill();
      }
    }), roughness: 0.9,
  }));
  tapis.rotation.x = -Math.PI / 2; tapis.position.set(0, 0.012, 0.6); tapis.receiveShadow = true; g.add(tapis);

  // Banquettes de part et d'autre, face au mur du fond
  [-4.8, 4.8].forEach((x) => {
    boite(2.2, 0.12, 0.55, matBois, x, 0.48, 2.6, g);
    boite(2.2, 0.45, 0.14, matBois, x, 0.78, 2.9, g);
    [-0.95, 0.95].forEach((dx) => boite(0.1, 0.42, 0.45, matBois, x + dx, 0.21, 2.6, g));
    obstacles.push({ x0: x - 1.1, x1: x + 1.1, z0: 2.3, z1: 2.9, h: 1 });
  });

  // Appliques dorées : mur du fond et murs latéraux
  const applique = (x, y, z) => {
    boite(0.12, 0.32, 0.12, matLaiton, x, y, z, g);
    const h = halo(coulN, 1.3, 0.35); h.position.set(x, y + 0.25, z); g.add(h);
  };
  [-5.5, 5.5].forEach((x) => applique(x, 3.2, -Z + 0.2));
  [-6.2, 2.4].forEach((z) => { applique(-X + 0.2, 3.2, z); applique(X - 0.2, 3.2, z); });
}
