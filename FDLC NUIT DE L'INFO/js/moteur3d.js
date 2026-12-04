/* ==========================================================
   MOTEUR 3D : rendu three.js, niveaux, animations, et
   DÉPLACEMENT repris de musee_2046.html :
   - ZQSD / WASD / flèches, relatifs à la caméra ; Maj pour courir
   - caméra à la 3e personne qui tourne autour du visiteur
     (glisser la souris), molette pour zoomer
   - la caméra se replace derrière le visiteur quand il avance
     et s'arrête avant un mur au lieu de passer derrière
   - collisions par boîtes au sol (on glisse le long des obstacles)
   ========================================================== */
const hote = $("monde");
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
hote.append(renderer.domElement);
const scene3 = new THREE.Scene();

/* ---------- Reflets : petite scène de studio (panneaux lumineux) transformée
   en carte d'environnement. Les métaux (or, chrome) reflètent ces lumières. ---------- */
(function environnement() {
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0x120f14);
  const panneauLum = (w, h, col, x, y, z, ry = 0, rx = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0); studio.add(m);
  };
  panneauLum(12, 3, 0xfff1d6, 0, 9, 0, 0, Math.PI / 2);      // plafond chaud
  panneauLum(4, 6, 0x9fb4c8, -9, 2, 0, Math.PI / 2);         // côté froid
  panneauLum(4, 6, 0xffc68a, 9, 2, 0, -Math.PI / 2);         // côté doré
  panneauLum(10, 1.2, 0x6a5a4a, 0, -2, -9);
  const pm = new THREE.PMREMGenerator(renderer);
  scene3.environment = pm.fromScene(studio, 0.04).texture;
  pm.dispose();
})();
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
function redimensionner() {
  const w = hote.clientWidth, h = hote.clientHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", redimensionner);
redimensionner();

/* ---------- Textures en cache (dessinées une fois) ---------- */
const TEX = {};
function texture(cle, w, h, dessin) {
  if (TEX[cle]) return TEX[cle];
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  dessin(cv.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return (TEX[cle] = t);
}
// Redessine une texture déjà créée (ex. statut d'une porte)
function retexture(cle, w, h, dessin) {
  if (TEX[cle]) { TEX[cle].dispose(); delete TEX[cle]; }
  return texture(cle, w, h, dessin);
}

/* ---------- Petits outils de construction ---------- */
function boite(w, h, d, mat, x, y, z, parent) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  if (parent) parent.add(m);
  return m;
}
const lumineux = (color) => new THREE.MeshBasicMaterial({ color });
// Halo lumineux (sprite additif) autour d'une ampoule, d'un lampadaire, d'un lustre
function halo(couleur, taille, opacite = 0.55) {
  const tex = texture("halo", 128, 128, (c, w, h) => {
    c.fillStyle = radial(c, w / 2, h / 2, 0, w / 2, [[0, "rgba(255,255,255,1)"], [0.25, "rgba(255,255,255,.45)"], [1, "rgba(255,255,255,0)"]]);
    c.fillRect(0, 0, w, h);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: couleur, transparent: true, opacity: opacite, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.scale.set(taille, taille, 1);
  return s;
}
function panneau(tex, w, h, opts = {}) {
  const mat = opts.basic
    ? new THREE.MeshBasicMaterial({ map: tex, transparent: !!opts.transparent, depthWrite: !opts.transparent, side: opts.double ? THREE.DoubleSide : THREE.FrontSide })
    : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: opts.lum ?? 0.25, transparent: !!opts.transparent });
  if (opts.additif) { mat.blending = THREE.AdditiveBlending; mat.transparent = true; mat.depthWrite = false; }
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
}

/* ---------- Animations (tweens) ---------- */
const anims = [];
const douceur = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
function anim(duree, maj, fin) {
  const a = { t: 0, duree: REDUCED ? Math.min(duree, 60) : duree, maj, fin };
  anims.push(a);
  return a;
}
const attendre = (ms, fin) => anim(ms, null, fin);
function majAnims(dt) {
  for (const a of anims.slice()) {
    a.t += dt * 1000;
    const k = Math.min(1, a.t / a.duree);
    if (a.maj) a.maj(k, douceur(k));
    if (k >= 1) { anims.splice(anims.indexOf(a), 1); if (a.fin) a.fin(); }
  }
}

/* ---------- Clavier ---------- */
const touches = new Set();
const ENTREES = {
  avant: ["w", "z", "arrowup"], arriere: ["s", "arrowdown"],
  gauche: ["a", "q", "arrowleft"], droite: ["d", "arrowright"], course: ["shift"],
};
const tient = (liste) => liste.some((k) => touches.has(k));

/* ---------- Visiteur ---------- */
const joueur = { x: 0, z: 0, ang: Math.PI, marche: false, bloque: false, vx: 0, vz: 0, vitesse: 0, sol: 0, hauteur: 0, vy: 0 };

/* ---------- Effets de jeu (Red Bull, chaussettes) : 7 secondes chacun ---------- */
const DUREE_BUFF = 7;            // secondes
const VITESSE_REDBULL = 1.8;     // course : vitesse multipliée
const SAUT_VITESSE = 7.2;        // saut des chaussettes : vitesse verticale au départ (environ 1,2 m)
const GRAVITE = 22;
const BUFF = { redbull: 0, chaussettes: 0 };   // instant de fin, en secondes
const maintenant = () => performance.now() / 1000;
function activerBuff(nom) { BUFF[nom] = maintenant() + DUREE_BUFF; }
function buffRestant(nom) { return Math.max(0, BUFF[nom] - maintenant()); }
function majSaut(dt) {
  if (joueur.hauteur > 0 || joueur.vy !== 0) {
    joueur.vy -= GRAVITE * dt;
    joueur.hauteur += joueur.vy * dt;
    if (joueur.hauteur <= 0) { joueur.hauteur = 0; joueur.vy = 0; }
  }
}
const pastilleBuff = $("buffPill");
function majBuffs() {
  const r = buffRestant("redbull"), c = buffRestant("chaussettes");
  // Chaussettes visibles sur le visiteur tant qu'on les porte
  if (joueurMesh.userData.chaussettes) joueurMesh.userData.chaussettes.forEach((m) => { m.visible = c > 0; });
  const txt = [r > 0 ? "Red Bull : course ×1,8 · " + Math.ceil(r) + " s" : "", c > 0 ? "Chaussettes : saut · " + Math.ceil(c) + " s" : ""].filter(Boolean).join("   ");
  if (pastilleBuff.textContent !== txt) { pastilleBuff.textContent = txt; pastilleBuff.hidden = !txt; }
}
const joueurMesh = visiteur3D();
scene3.add(joueurMesh);

let niveau = null;   // niveau affiché : plaza, salle ou Hall of Fame

// Collisions au sol : boîtes { x0, x1, z0, z1, h } et ellipses { cx, cz, rx, rz, h }
function libre(x, z, r) {
  for (const o of niveau.obstacles) {
    if (o.rx) {
      const nx = (x - o.cx) / (o.rx + r), nz = (z - o.cz) / (o.rz + r);
      if (nx * nx + nz * nz < 1) return false;
    } else if (x > o.x0 - r && x < o.x1 + r && z > o.z0 - r && z < o.z1 + r) return false;
  }
  return true;
}
function angleDiff(a, b) { return ((a - b + Math.PI * 3) % (Math.PI * 2)) - Math.PI; }

/* ---------- Caméra qui tourne autour du visiteur ---------- */
const cam = { yaw: 0, pitch: 0.42, dist: 7, distEff: 7, init: false };
let cine = null;              // plan de caméra imposé (table, porte) : { pos, cible }
const regard = new THREE.Vector3();
let glisse = null, dernierDrag = 0, bougeSouris = 0;
const canvas3 = renderer.domElement;
canvas3.addEventListener("pointerdown", (e) => { glisse = { x: e.clientX, y: e.clientY }; bougeSouris = 0; });
window.addEventListener("pointerup", (e) => {
  if (glisse && bougeSouris < 6) cliquer(e);
  glisse = null;
});
window.addEventListener("pointermove", (e) => {
  survoler(e);
  if (!glisse || cine) return;
  bougeSouris += Math.abs(e.clientX - glisse.x) + Math.abs(e.clientY - glisse.y);
  dernierDrag = performance.now();
  cam.yaw -= (e.clientX - glisse.x) * 0.006;
  cam.pitch = Math.min(1.2, Math.max(0.12, cam.pitch + (e.clientY - glisse.y) * 0.004));
  glisse = { x: e.clientX, y: e.clientY };
});
canvas3.addEventListener("wheel", (e) => {
  e.preventDefault();
  cam.dist = Math.min(12, Math.max(3, cam.dist + e.deltaY * 0.01));
}, { passive: false });

// Distance utile : s'arrête avant le premier mur qui masquerait le visiteur
function distanceUtile(tx, ty, tz, px, py, pz, dmax) {
  const n = 40;
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const x = tx + (px - tx) * t, y = ty + (py - ty) * t, z = tz + (pz - tz) * t;
    for (const o of niveau.obstacles) {
      if (o.rx || y >= o.h) continue;
      if (x > o.x0 - 0.3 && x < o.x1 + 0.3 && z > o.z0 - 0.3 && z < o.z1 + 0.3) return Math.max(1.6, (t - 0.03) * dmax);
    }
  }
  return dmax;
}
function majCamera(dt) {
  const k = 1 - Math.pow(0.0005, dt);
  if (cine) {
    camera.position.lerp(cine.pos, 1 - Math.pow(0.02, dt));
    regard.lerp(cine.cible, 1 - Math.pow(0.02, dt));
    camera.lookAt(regard);
    return;
  }
  // Recalage doux derrière le visiteur quand il avance ou recule (pas en pas de côté)
  if (joueur.marche && joueur.avance && performance.now() - dernierDrag > 1200) {
    cam.yaw += angleDiff(joueur.ang + Math.PI, cam.yaw) * Math.min(1, dt * 1.6);
  }
  const hy = 1.5 + Math.sin(performance.now() / 1000 * 2) * 0.01;
  const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  const dx = Math.sin(cam.yaw) * cp, dz = Math.cos(cam.yaw) * cp;
  const utile = distanceUtile(joueur.x, hy, joueur.z, joueur.x + dx * cam.dist, hy + sp * cam.dist, joueur.z + dz * cam.dist, cam.dist);
  cam.distEff += (utile - cam.distEff) * (utile < cam.distEff ? 0.6 : Math.min(1, dt * 2));
  const d = cam.distEff;
  const px = joueur.x + dx * d, py = Math.min(niveau.plafond - 0.35, hy + sp * d), pz = joueur.z + dz * d;
  if (!cam.init) { camera.position.set(px, py, pz); regard.set(joueur.x, hy, joueur.z); cam.init = true; }
  camera.position.x += (px - camera.position.x) * k;
  camera.position.y += (py - camera.position.y) * k;
  camera.position.z += (pz - camera.position.z) * k;
  regard.lerp(new THREE.Vector3(joueur.x, hy, joueur.z), k);
  camera.lookAt(regard);
}

/* ---------- Déplacement relatif à la caméra ---------- */
function deplacerJoueur(mx, mz) {
  if (libre(joueur.x + mx, joueur.z, 0.35)) joueur.x += mx;
  if (libre(joueur.x, joueur.z + mz, 0.35)) joueur.z += mz;
}
function majJoueur(dt) {
  const ax = (tient(ENTREES.droite) ? 1 : 0) - (tient(ENTREES.gauche) ? 1 : 0);
  const ay = (tient(ENTREES.avant) ? 1 : 0) - (tient(ENTREES.arriere) ? 1 : 0);
  const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
  const rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
  let dx = rx * ax + fx * ay, dz = rz * ax + fz * ay;
  const n = Math.hypot(dx, dz);
  joueur.avance = ay !== 0;
  // Inertie : on accélère et on freine en douceur au lieu de démarrer d'un coup
  const v = n > 0.01 ? (tient(ENTREES.course) ? 7.5 : 4.2) * (buffRestant("redbull") > 0 ? VITESSE_REDBULL : 1) : 0;
  if (n > 0.01) { dx /= n; dz /= n; }
  const k = 1 - Math.exp(-dt * (n > 0.01 ? 9 : 12));
  joueur.vx += (dx * v - joueur.vx) * k;
  joueur.vz += (dz * v - joueur.vz) * k;
  joueur.vitesse = Math.hypot(joueur.vx, joueur.vz);
  joueur.marche = joueur.vitesse > 0.4;
  if (joueur.vitesse > 0.02) {
    const ox = joueur.x, oz = joueur.z;
    deplacerJoueur(joueur.vx * dt, joueur.vz * dt);
    // Contre un mur, la vitesse bloquée est perdue
    if (dt > 0) { joueur.vx = (joueur.x - ox) / dt; joueur.vz = (joueur.z - oz) / dt; }
    if (n > 0.01) joueur.ang += angleDiff(Math.atan2(dx, dz), joueur.ang) * Math.min(1, dt * 10);
  }
}

/* ---------- Bulle « E : action » au-dessus du visiteur ---------- */
const bulle = $("bulle"), bulleTxt = $("bulleTxt");
let bulleLabel = "";
function majBulle() {
  const p = !joueur.bloque && !modalOuvert() && niveau.proche ? niveau.proche() : null;
  const label = p ? p.label : "";
  if (label !== bulleLabel) {
    bulleLabel = label;
    bulleTxt.textContent = label;
    bulle.hidden = !label;
    announce(label ? `Touche E : ${label}` : "");
  }
  if (!label) return;
  const v = new THREE.Vector3(joueur.x, 2.35, joueur.z).project(camera);
  bulle.style.left = `${(v.x * 0.5 + 0.5) * 100}%`;
  bulle.style.top = `${(-v.y * 0.5 + 0.5) * 100}%`;
}

/* ---------- Souris : clic et survol des objets cliquables ---------- */
const rayon = new THREE.Raycaster();
function viser(e) {
  const r = canvas3.getBoundingClientRect();
  const v = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  if (Math.abs(v.x) > 1 || Math.abs(v.y) > 1 || !niveau || !niveau.cliquables) return null;
  rayon.setFromCamera(v, camera);
  const hit = rayon.intersectObjects(niveau.cliquables.map((c) => c.mesh), true)[0];
  if (!hit) return null;
  return niveau.cliquables.find((c) => { let o = hit.object; while (o) { if (o === c.mesh) return true; o = o.parent; } return false; });
}
function cliquer(e) {
  if (modalOuvert()) return;
  const c = viser(e);
  if (c) c.clic();
}
function survoler(e) {
  if (glisse || modalOuvert()) return;
  const c = viser(e);
  canvas3.style.cursor = c ? "pointer" : "grab";
  if (niveau && niveau.survol) niveau.survol(c);
}

/* ---------- Fondu entre deux niveaux ---------- */
const voile = $("fondu");
function fondu(couleur, fin) {
  voile.style.background = couleur;
  voile.classList.add("on");
  setTimeout(() => { fin(); requestAnimationFrame(() => voile.classList.remove("on")); }, REDUCED ? 80 : 450);
}

/* ---------- Niveaux ---------- */
function nettoyer(obj) {
  obj.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) [].concat(o.material).forEach((m) => m.dispose());
  });
}
// fabrique() renvoie { groupe, obstacles, plafond, fond, proche(), update(), cliquables, touche(), echap() }
function charger(fabrique, depart) {
  // depart : { x, z, ang } ; sinon le niveau fournit le sien (niveau.depart)
  if (niveau) { scene3.remove(niveau.groupe); nettoyer(niveau.groupe); if (niveau.quitter) niveau.quitter(); }
  anims.length = 0;
  niveau = fabrique();
  $("minimap").style.display = niveau.carte ? "" : "none";   // la mini-carte n'existe que dans la ville
  scene3.add(niveau.groupe);
  scene3.background = new THREE.Color(niveau.fond || PALETTE.nuit);
  const [pres, loin] = niveau.brume || [22, 60];
  scene3.fog = new THREE.Fog(niveau.fond || PALETTE.nuit, pres, loin);
  depart = depart || niveau.depart;
  joueur.x = depart.x; joueur.z = depart.z; joueur.ang = depart.ang;
  joueur.bloque = false; joueur.marche = false; joueur.vx = joueur.vz = 0;
  joueur.assis = null;
  joueurMesh.visible = true;
  cam.yaw = depart.ang + Math.PI; cam.init = false; cine = null;
  cam.dist = cam.distEff = niveau.distCam || 7;
  touches.clear();
}

/* ---------- Cartel d'un tableau (fenêtre HTML #exhibitModal) ---------- */
const modal = $("exhibitModal");
const modalOuvert = () => modal.classList.contains("open") || capsuleEstOuverte() || estOuvertNuit() || estOuvertRoulette() || estOuvertGenerique() || estOuvertEquipement();

/* ---------- Touches ---------- */
window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (niveau.intro && niveau.intro.actif) return;   // page d'accueil : le bouton garde la main
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
  if (modalOuvert()) { if (niveau.toucheModal) niveau.toucheModal(k); return; }
  if (niveau.touche && niveau.touche(k, e)) return;
  if (k === "escape") { if (niveau.echap) niveau.echap(); return; }
  // Chaussettes enfilées : espace = saut pendant 7 secondes (pas en véhicule)
  if (k === " " && !e.repeat && !joueur.bloque && buffRestant("chaussettes") > 0 && joueur.hauteur === 0 && !(niveau.enEngin && niveau.enEngin())) joueur.vy = SAUT_VITESSE;
  touches.add(k);
  if ((k === "e" || k === "enter") && !e.repeat && !joueur.bloque) {
    const p = niveau.proche && niveau.proche();
    if (p) p.agir();
  }
});
window.addEventListener("keyup", (e) => touches.delete(e.key.toLowerCase()));
window.addEventListener("blur", () => touches.clear());

/* ---------- Boucle principale ---------- */
let avant = performance.now();
function boucle(now) {
  const dt = Math.min(0.05, Math.max(0, (now - avant) / 1000));
  avant = now;
  const t = now / 1000;
  majAnims(dt);
  if (niveau.enEngin && niveau.enEngin()) { /* véhicule conduit : géré dans niveau.update */ }
  else if (!joueur.bloque && !modalOuvert()) majJoueur(dt);
  else if (!joueur.auto) { joueur.marche = false; joueur.vx = joueur.vz = joueur.vitesse = 0; }
  const yCible = niveau.solY ? niveau.solY(joueur.x, joueur.z) : 0;
  joueur.sol += (yCible - joueur.sol) * Math.min(1, dt * 14);
  majSaut(dt);
  joueurMesh.position.set(joueur.x, joueur.assis ? joueur.assis.y : joueur.sol + joueur.hauteur, joueur.z);
  joueurMesh.rotation.y = joueur.ang;
  animerPas(joueurMesh, joueur.marche, t, joueur.auto ? 4.2 : joueur.vitesse, dt);
  // Assis (tirage des cartes) : cuisses vers l'avant, le bassin reste sur le tabouret
  if (joueur.assis) { joueurMesh.userData.jg.rotation.x = joueurMesh.userData.jd.rotation.x = -Math.PI / 2; }
  if (niveau.update) niveau.update(dt, t);
  majCamera(dt);
  majBulle();
  majBuffs();
  renderer.render(scene3, camera);
  requestAnimationFrame(boucle);
}

// Fait marcher le visiteur tout seul jusqu'à un point (entrée dans une salle)
function marcherVers(x, z, duree, fin) {
  const x0 = joueur.x, z0 = joueur.z;
  joueur.auto = true; joueur.marche = true;
  joueur.ang = Math.atan2(x - x0, z - z0);
  anim(duree, (k) => { joueur.x = x0 + (x - x0) * k; joueur.z = z0 + (z - z0) * k; }, () => { joueur.auto = false; joueur.marche = false; if (fin) fin(); });
}
