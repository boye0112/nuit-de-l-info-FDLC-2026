/* ==========================================================
   HALL OF FAME 3D : un socle par salle ouverte ; les salles
   visitées affichent leur hologramme sous un spot.
   ========================================================== */
const HALL3 = { X: 10, Z: 6, H: 6 };

function hall3D() {
  const { X, Z, H } = HALL3;
  const g = new THREE.Group();
  const obstacles = [];
  g.add(new THREE.HemisphereLight(0xf2ece0, 0x221d15, 0.8));
  const haut = new THREE.DirectionalLight(0xfff6e8, 0.35);
  haut.position.set(2, 12, 6); haut.castShadow = true; haut.shadow.mapSize.set(1024, 1024);
  Object.assign(haut.shadow.camera, { left: -12, right: 12, top: 8, bottom: -8 });
  g.add(haut);

  const sol = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, 2 * Z), new THREE.MeshStandardMaterial({
    map: texture("sol-hall", 1024, 614, (c, w, h) => dessinerSol(c, w, h, 20, "#24211c", "rgba(217,200,154,.16)")), roughness: 0.3, metalness: 0.3,
  }));
  sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; g.add(sol);
  boite(2 * X, 0.2, 2 * Z, matStd(0x14120e), 0, H + 0.1, 0, g);
  const matMur = new THREE.MeshStandardMaterial({ map: texture("mur-hall", 1024, 512, (c, w, h) => dessinerMur(c, w, h, "#bdb4a2")), roughness: 0.8 });
  murAvecOuvertures(g, "z", -X, -Z, Z, [], matMur, H);
  murAvecOuvertures(g, "z", X, -Z, Z, [], matMur, H);
  murAvecOuvertures(g, "x", -Z, -X, X, [], matMur, H);
  murAvecOuvertures(g, "x", Z, -X, X, [{ c: 0, L: HALL_DOOR.L, H: HALL_DOOR.H }], matMur, H);
  obstacles.push({ x0: -X - 2, x1: -X + 0.25, z0: -Z - 2, z1: Z + 2, h: 99 }, { x0: X - 0.25, x1: X + 2, z0: -Z - 2, z1: Z + 2, h: 99 },
    { x0: -X - 2, x1: X + 2, z0: -Z - 2, z1: -Z + 0.25, h: 99 }, { x0: -X - 2, x1: X + 2, z0: Z - 0.25, z1: Z + 2, h: 99 });
  const bande = lumineux(0xe9dcb8);
  boite(2 * X, 0.05, 0.05, bande, 0, H - 0.5, -Z + 0.22, g);
  boite(2 * X, 0.035, 0.05, bande, 0, 0.05, -Z + 0.22, g);

  // Titre gravé directement dans le mur : lettrage sans cadre, collé à la surface
  const titre = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.2), new THREE.MeshStandardMaterial({
    map: texture("titre-hall-mur", 1400, 240, (c, w, h) => {
      c.textAlign = "center"; c.textBaseline = "middle";
      c.font = `700 150px ${SERIF}`;
      c.shadowColor = "rgba(255,246,220,.7)"; c.shadowOffsetX = 2; c.shadowOffsetY = 3; c.shadowBlur = 2;
      c.fillStyle = "#3d2e14"; c.fillText("Hall of Fame", w / 2, h / 2 - 22);
      c.shadowColor = "transparent";
      c.font = `500 46px ${SERIF}`; c.fillStyle = "#4a3920";
      c.fillText("Les salles que vous avez visitées", w / 2, h / 2 + 88);
    }), transparent: true, roughness: 0.9, depthWrite: false,
  }));
  titre.position.set(0, 4.6, -Z + 0.206); titre.renderOrder = 1; g.add(titre);

  const holos = [];
  const n = THEMES.length, gap = Math.min(3.6, (2 * X - 3) / n);
  THEMES.forEach((th, i) => {
    const x = (i - (n - 1) / 2) * gap, z = -2.4, vu = STATE.rooms.includes(th.id);
    const coul = doux(th, 0.25);
    const socle = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 1.1, 36), matStd(vu ? 0xe6e1d6 : 0x3a3d44, { roughness: 0.45 }));
    socle.position.set(x, 0.55, z); socle.castShadow = true; socle.receiveShadow = true; g.add(socle);
    obstacles.push({ x0: x - 0.7, x1: x + 0.7, z0: z - 0.7, z1: z + 0.7, h: 1.2 });
    const plaque = panneau(texture("plaque-" + th.id + (vu ? "-vu" : ""), 512, 110, (c, w, h) => dessinerEnseigne(c, w, h, vu ? th.short : "Non visitée", null, vu ? coul : "#6b7280")), 1.5, 0.32, { lum: 0.8 });
    plaque.position.set(x, 0.55, z + 0.62); g.add(plaque);
    const tex = texture("holo-" + (vu ? th.id : "x") + (vu ? "" : "-gris"), 256, 256, (c, w, h) => (vu ? dessinerHolo(c, w, h, th.id, coul)
      : (c.fillStyle = "#6b7280", c.font = `700 150px ${SERIF}`, c.textAlign = "center", c.textBaseline = "middle", c.fillText("?", w / 2, h / 2))));
    const holo = panneau(tex, 0.9, 0.9, { basic: true, additif: true, double: true });
    holo.position.set(x, 1.75, z); holo.material.opacity = vu ? 1 : 0.4; g.add(holo);
    holos.push(holo);
    if (vu) {
      const spot = new THREE.SpotLight(hexNum(coul), 1.2, 7, 0.4, 0.5, 1.2);
      spot.position.set(x, H - 0.3, z + 0.5); spot.target.position.set(x, 1, z); g.add(spot, spot.target);
    }
  });

  // Bouton « Fin du jeu » : toujours sur le mur. Verrouillé tant que tout n'est pas trouvé (finUnlocked, finale.js)
  const FIN_BOUTON = { x: 5.4, y: 1.7, z: -Z + 0.25 };
  const dessinerFin = (ouvert) => (c, w, h) => {
    c.fillStyle = ouvert ? "#1d3a8a" : "#2a2d33"; c.fillRect(0, 0, w, h);
    c.strokeStyle = ouvert ? "#ffc857" : "#6b7280"; c.lineWidth = 8; c.strokeRect(10, 10, w - 20, h - 20);
    c.fillStyle = ouvert ? "#ffc857" : "#9ca3af"; c.font = `700 58px ${SERIF}`; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText("Fin du jeu", w / 2, ouvert ? h / 2 : h / 2 - 20);
    if (!ouvert) { c.font = `400 26px ${SERIF}`; c.fillText("verrouillée : tout trouver", w / 2, h / 2 + 34); }
  };
  const finOuvert = panneau(texture("bouton-fin", 512, 160, dessinerFin(true)), 2.0, 0.62, { lum: 0.9 });
  const finVerrou = panneau(texture("bouton-fin-verrou", 512, 160, dessinerFin(false)), 2.0, 0.62, { lum: 0.6 });
  [finOuvert, finVerrou].forEach((m) => { m.position.set(FIN_BOUTON.x, FIN_BOUTON.y, FIN_BOUTON.z + 0.02); g.add(m); });
  finOuvert.visible = false;

  // Panneau permanent « Défis & projets » : résumé sur le mur, classement complet au lutrin
  const PANNEAU_DEFIS = { x: -5.4, y: 1.7, z: -Z + 0.25 };
  const panneauDefis = panneau(texture("panneau-defis", 1040, 720, (c, w, h) => {
    c.fillStyle = "#1b1f2b"; c.fillRect(0, 0, w, h);
    c.strokeStyle = "#d9c89a"; c.lineWidth = 10; c.strokeRect(14, 14, w - 28, h - 28);
    c.fillStyle = "#f5e6b8"; c.font = `700 52px ${SERIF}`; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText("Nuit de l'Info · Défis & projets", w / 2, 92);
    c.textAlign = "left"; c.font = `600 34px ${SERIF}`; c.fillStyle = "#ffc857";
    c.fillText("Défis 2025", 70, 190);
    c.font = `400 30px ${SERIF}`; c.fillStyle = "#e6dcc4";
    NUIT_INFO.defis.slice(0, 3).forEach((d, i) => c.fillText("• " + d.nom, 90, 245 + i * 52));
    c.font = `600 34px ${SERIF}`; c.fillStyle = "#ffc857";
    c.fillText("Projets nationaux", 70, 440);
    c.font = `400 30px ${SERIF}`; c.fillStyle = "#e6dcc4";
    NUIT_INFO.projets.slice(0, 3).forEach((p, i) => c.fillText("• " + p.nom, 90, 495 + i * 52));
    c.textAlign = "center"; c.font = `400 26px ${SERIF}`; c.fillStyle = "#9ca3af";
    c.fillText("Touchez le lutrin ou ce panneau pour tout lire", w / 2, 650);
  }), 2.6, 1.8, { lum: 0.85 });
  panneauDefis.position.set(PANNEAU_DEFIS.x, PANNEAU_DEFIS.y, PANNEAU_DEFIS.z + 0.02); g.add(panneauDefis);

  // Lutrin « Nuit de l'Info » : ouvre le mur des classements (fenêtre #nuitModal)
  const LUTRIN = { x: -6.5, z: 2.4 };
  const socleLutrin = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 0.9), matStd(0x3a3d44, { roughness: 0.5 }));
  socleLutrin.position.set(LUTRIN.x, 0.5, LUTRIN.z); socleLutrin.castShadow = true; socleLutrin.receiveShadow = true; g.add(socleLutrin);
  obstacles.push({ x0: LUTRIN.x - 0.7, x1: LUTRIN.x + 0.7, z0: LUTRIN.z - 0.45, z1: LUTRIN.z + 0.45, h: 1.1 });
  const plaqueLutrin = panneau(texture("plaque-nuit", 512, 160, (c, w, h) => dessinerEnseigne(c, w, h, "Nuit de l'Info", "Classements et défis", "#d9c89a")), 1.6, 0.5, { lum: 0.8 });
  plaqueLutrin.position.set(LUTRIN.x, 1.5, LUTRIN.z + 0.47); g.add(plaqueLutrin);

  const SORTIE = { x: 0, z: Z - 1.6 };
  function sortir() {
    if (joueur.bloque) return;
    joueur.bloque = true;
    marcherVers(0, Z + 0.6, 800);
    cine = { pos: new THREE.Vector3(0, 3, Z - 5), cible: new THREE.Vector3(0, 1.6, Z + 2) };
    attendre(550, () => fondu("#0d1219", () => allerPlaza("hall")));
  }
  return {
    groupe: g, obstacles, plafond: H, distCam: 6, fond: 0x100e0a,
    depart: { x: 0, z: Z - 2, ang: Math.PI },
    proche: () => {
      if (Math.hypot(joueur.x - LUTRIN.x, joueur.z - LUTRIN.z) < 2.2) return { label: "Lire les classements de la Nuit de l'Info", agir: ouvrirNuit };
      if (Math.hypot(joueur.x - PANNEAU_DEFIS.x, joueur.z - PANNEAU_DEFIS.z) < 2.6) return { label: "Lire les défis et projets de la Nuit de l'Info", agir: ouvrirNuit };
      if (Math.hypot(joueur.x - FIN_BOUTON.x, joueur.z - FIN_BOUTON.z) < 2.4) {
        return finUnlocked() ? { label: "Appuyer sur le bouton « Fin du jeu »", agir: lancerFinale }
          : { label: "Fin du jeu verrouillée : visitez les 4 salles et trouvez 1 logo", agir: () => say("Fin verrouillée : visitez les 4 salles et trouvez 1 logo de La Nuit de l'Info à la roulette.", 4000) };
      }
      return Math.hypot(joueur.x - SORTIE.x, joueur.z - SORTIE.z) < 1.8 ? { label: "Retourner dans le hall", agir: sortir } : null;
    },
    toucheModal(k) { if (k === "escape" || k === "e" || k === " " || k === "enter") fermerNuit(); },
    echap: sortir,
    update(dt, t) {
      holos.forEach((h, i) => { h.rotation.y = t * 0.7 + i; h.position.y = 1.75 + Math.sin(t * 1.5 + i) * 0.05; });
      const ouvert = finUnlocked();
      finOuvert.visible = ouvert; finVerrou.visible = !ouvert;
      finOuvert.scale.setScalar(ouvert ? 1 + 0.03 * Math.sin(t * 3) : 1);
    },
  };
}


/* ----- Mur des classements de la Nuit de l'Info (contenu : NUIT_INFO dans contenu.js) ----- */
function estOuvertNuit() { const m = $("nuitModal"); return !!m && m.classList.contains("open"); }
function ouvrirNuit() {
  const liste = $("nuitListe");
  liste.textContent = "";
  const el = (tag, cls, texte) => { const e = document.createElement(tag); if (cls) e.className = cls; if (texte != null) e.textContent = texte; return e; };
  const section = (titre, sous) => { const h = el("h3", "nuit-h", titre); liste.appendChild(h); if (sous) liste.appendChild(el("p", "nuit-sous", sous)); };
  const ligne = (rang, nom, meta, resume) => {
    const li = el("li", "nuit-item");
    li.appendChild(el("span", "nuit-rang", String(rang)));
    const corps = el("div", "nuit-corps");
    corps.appendChild(el("div", "nuit-nom", nom));
    if (meta) corps.appendChild(el("div", "nuit-meta", meta));
    corps.appendChild(el("p", "nuit-resume", resume));
    li.appendChild(corps);
    return li;
  };
  section("Projets nationaux", "Sélection éditoriale : titres et années à vérifier avant diffusion.");
  const ol1 = el("ol", "nuit-liste");
  NUIT_INFO.projets.forEach((p, i) => ol1.appendChild(ligne(i + 1, p.nom, String(p.annee), p.resume)));
  liste.appendChild(ol1);
  section("Défis 2025", "Défis retrouvés sur la page officielle de l'édition 2025, avec le nombre d'équipes indiqué par le site.");
  const ol2 = el("ol", "nuit-liste");
  NUIT_INFO.defis.forEach((d, i) => ol2.appendChild(ligne(i + 1, d.nom, d.equipes + " équipes", d.resume)));
  liste.appendChild(ol2);
  liste.appendChild(el("p", "nuit-pied", "Défi national 2025 : " + NUIT_INFO.defiNational.equipes + " équipes. Classement éditorial, non un palmarès officiel."));
  $("nuitTitre").textContent = NUIT_INFO.titre;
  $("nuitSous").textContent = NUIT_INFO.sous;
  const m = $("nuitModal");
  m.classList.add("open"); m.setAttribute("aria-hidden", "false");
  liste.scrollTop = 0;
}
function fermerNuit() { const m = $("nuitModal"); m.classList.remove("open"); m.setAttribute("aria-hidden", "true"); }
