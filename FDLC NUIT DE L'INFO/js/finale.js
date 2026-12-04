/* ==========================================================
   FIN DU JEU (œuf de Pâques). Accessible quand tout est trouvé :
   les 4 salles visitées et 1 logo de La Nuit de l'Info trouvé à la roulette.
   Un bouton apparaît dans le Hall of Fame. Séquence : une voiture
   Red Bull rebondit sur un trampoline Décathlon et s'envole, puis
   un effroi (cri et visage), puis un générique avec musique douce.
   Les noms du générique sont à compléter plus tard.
   ========================================================== */
const FIN = { enCours: false, sortie: false };
function finUnlocked() { return visitedCount() >= THEMES.length && PROGRES_NUIT.logos >= VILLE_OBJECTIF; }

/* ---------- Son : cri synthétisé et musique douce (Web Audio, sans fichier) ---------- */
let audioCtx = null;
function audio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}
function jouerCri() {
  const a = audio(); if (!a) return;
  const t = a.currentTime;
  const o = a.createOscillator(), g = a.createGain();
  o.type = "sawtooth";
  o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(980, t + 0.9); o.frequency.exponentialRampToValueAtTime(420, t + 1.6);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + 1.9);
  const n = a.createBuffer(1, Math.floor(a.sampleRate * 1.8), a.sampleRate), d = n.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource(); src.buffer = n;
  const f = a.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1800; f.Q.value = 0.8;
  const gn = a.createGain(); gn.gain.setValueAtTime(0.35, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
  src.connect(f).connect(gn).connect(a.destination); src.start(t);
}
let musique = null;
function jouerMusique() {
  const a = audio(); if (!a || musique) return;
  const sortie = a.createGain(); sortie.gain.value = 0; sortie.connect(a.destination);
  sortie.gain.linearRampToValueAtTime(0.16, a.currentTime + 3);
  const accords = [[220, 277, 330], [175, 220, 262], [262, 330, 392], [196, 247, 294]];
  const notes = [];
  accords.forEach((acc, k) => acc.forEach((hz) => {
    const o = a.createOscillator(), g = a.createGain();
    o.type = "sine"; o.frequency.value = hz; g.gain.value = 0;
    o.connect(g).connect(sortie); o.start(); notes.push({ g, k });
  }));
  const minuteur = setInterval(() => {
    const cour = Math.floor((a.currentTime / 4) % accords.length);
    notes.forEach(({ g, k }) => g.gain.setTargetAtTime(k === cour ? 0.12 : 0, a.currentTime, 0.9));
  }, 300);
  musique = { sortie, notes, minuteur, a };
}
function arreterMusique() {
  if (!musique) return;
  const { sortie, notes, minuteur, a } = musique;
  clearInterval(minuteur);
  sortie.gain.linearRampToValueAtTime(0, a.currentTime + 1.5);
  notes.forEach(({ g }) => g.gain.setTargetAtTime(0, a.currentTime, 0.3));
  musique = null;
}

/* ---------- Éléments 3D de la scène ---------- */
// Voiture Red Bull : carrosserie bleu nuit, logos sur les portières, ailerons et flammes
function voitureRedBull() {
  const v = faireVoiture(0x1d3a8a);
  const logo = logoTex(LOGO_REDBULL, "#ffffff");
  const rouge = matStd(0xd7141a, { roughness: 0.4 });
  [-1, 1].forEach((s) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.0), new THREE.MeshBasicMaterial({ map: logo }));
    p.position.set(s * 0.97, 0.85, 0.2); p.rotation.y = s * Math.PI / 2; v.add(p);
    boite(0.05, 0.14, 4.2, rouge, s * 0.975, 0.42, 0, v);
  });
  boite(2.6, 0.08, 0.6, rouge, 0, 1.55, -2.0, v);
  [-1, 1].forEach((s) => boite(0.08, 0.5, 0.08, matStd(0x111111), s * 1.0, 1.3, -2.0, v));
  const flammes = halo(0xff8a2a, 2.4, 0.9); flammes.position.set(0, 0.7, -2.5); v.add(flammes);
  v.userData.flammes = flammes;
  return v;
}
// Trampoline Décathlon : toile bleue et noire, cadre bleu, logo sur le cadre
function trampolineDecathlon() {
  const t = new THREE.Group();
  const toile = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.08, 40), matStd(0x1f2937, { roughness: 0.9 }));
  toile.position.y = 0.46; t.add(toile);
  const cadre = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.08, 10, 48), matStd(0x0082c3, { roughness: 0.5 }));
  cadre.rotation.x = Math.PI / 2; cadre.position.y = 0.5; t.add(cadre);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2;
    cyl(0.06, 0.06, 0.46, matStd(0x0082c3), Math.cos(a) * 2.1, 0.23, Math.sin(a) * 2.1, t, 8);
  }
  const panneau = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5), new THREE.MeshBasicMaterial({ map: logoTex(LOGO_DECATHLON, "#0082c3") }));
  panneau.position.set(0, 0.8, -2.7); panneau.rotation.y = Math.PI; t.add(panneau);
  t.userData.toile = toile;
  return t;
}
// Visage de l'effroi : dessiné ici, sans image extérieure
function visageEffroiTex() {
  return texture("visage-effroi", 256, 256, (c, w, h) => {
    c.fillStyle = "#4a2a1a"; c.beginPath(); c.ellipse(w / 2, h * 0.2, 110, 70, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#b9c9a5"; c.beginPath(); c.ellipse(w / 2, h / 2, 92, 112, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#050505";
    c.beginPath(); c.ellipse(w * 0.36, h * 0.4, 28, 36, 0, 0, Math.PI * 2); c.ellipse(w * 0.64, h * 0.4, 28, 36, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#ffffff";
    c.beginPath(); c.arc(w * 0.36 + 7, h * 0.4 - 9, 6, 0, Math.PI * 2); c.arc(w * 0.64 + 7, h * 0.4 - 9, 6, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#2a0606";
    c.beginPath(); c.ellipse(w / 2, h * 0.73, 64, 52, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#f4f1e6";
    for (let i = 0; i < 6; i++) { const x = w / 2 - 56 + i * 22; c.beginPath(); c.moveTo(x, h * 0.66); c.lineTo(x + 11, h * 0.8); c.lineTo(x + 22, h * 0.66); c.fill(); }
  });
}

/* ---------- La scène de fin (niveau 3D dédié) ---------- */
function finale3D() {
  const g = new THREE.Group(); const obstacles = [];
  g.add(new THREE.HemisphereLight(0x8fa6d6, 0x0a0a14, 0.75));
  const lune = new THREE.DirectionalLight(0xbfd0ff, 0.6); lune.position.set(-20, 40, 10); g.add(lune);
  const herbe = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), matStd(0x1d3a24, { roughness: 0.9 }));
  herbe.rotation.x = -Math.PI / 2; herbe.position.set(0, -0.01, 120); g.add(herbe);
  const route = new THREE.Mesh(new THREE.PlaneGeometry(9, 500), matStd(0x2b2f36, { roughness: 0.8 }));
  route.rotation.x = -Math.PI / 2; route.position.set(0, 0.005, 150); g.add(route);
  for (let z = -50; z < 300; z += 8) boite(0.18, 0.02, 3, lumineux(0xe5e7eb), 0, 0.02, z, g);
  // Trampoline au milieu de la route, voiture au départ
  const tramp = trampolineDecathlon(); g.add(tramp);
  // Skyline lointaine
  for (let i = 0; i < 26; i++) {
    const h = 12 + ((i * 37) % 30), x = -120 + i * 9.5;
    boite(7, h, 7, matStd(0x1a2030), x, h / 2, 260 + (i % 3) * 8, g);
  }
  // Ciel étoilé
  const pos = new Float32Array(3 * 500);
  for (let i = 0; i < 500; i++) { const a = Math.random() * Math.PI * 2, e = Math.random() * 1.1; const r = 300; pos[3 * i] = Math.cos(a) * Math.cos(e) * r; pos[3 * i + 1] = 20 + Math.sin(e) * r * 0.9; pos[3 * i + 2] = 120 + Math.sin(a) * Math.cos(e) * r * 0.5; }
  const etoiles = new THREE.BufferGeometry(); etoiles.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.add(new THREE.Points(etoiles, new THREE.PointsMaterial({ color: 0xffffff, size: 1.3, sizeAttenuation: false })));
  const voiture = voitureRedBull(); g.add(voiture);
  const visage = new THREE.Mesh(new THREE.PlaneGeometry(3, 3.4), new THREE.MeshBasicMaterial({ map: visageEffroiTex(), transparent: true, depthTest: false }));
  visage.visible = false; visage.renderOrder = 10; g.add(visage);

  const SCARE = 8.3, SCARE_FIN = 9.6, NOIR = 9.8, GENERIQUE = 10.8;
  // Pendant la séquence, pas d'interface : on la rétablit en quittant (voir quitter)
  $("hud").style.visibility = $("cardsPill").style.visibility = $("minimap").style.visibility = "hidden";
  let tl = 0, scare = false, noir = false, generique = false;
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

  return {
    groupe: g, obstacles, plafond: 60, fond: 0x070b16, brume: [90, 300], distCam: 8,
    depart: { x: 0, z: 0, ang: 0 },
    proche: () => null,
    toucheModal(k) { if (generique && ["escape", "enter", " ", "e"].includes(k)) retourHall(); },
    update(dt, t) {
      joueur.bloque = true;
      tl += dt;
      let cx = 0, cy, cz, tangage = 0, roulis = 0;
      if (tl < 4) {
        // La voiture arrive sur la route, puis monte sur le trampoline
        cz = -60 + 15 * tl;
        cy = Math.max(0, Math.min(1, (cz + 3) / 3)) * 0.5;
      } else {
        // Rebond : la voiture décolle du trampoline et s'envole
        const f = tl - 4;
        cz = 18 * f; cy = 0.5 + 10 * f - 1.1 * f * f;   // monte jusqu'à ~23 m puis retombe
        roulis = f * 0.8; tangage = -0.25 + 0.1 * Math.sin(f * 1.7);
      }
      // Toile du trampoline qui s'enfonce au contact
      const s = tl >= 3.7 && tl < 4.3 ? Math.sin(Math.PI * (tl - 3.7) / 0.6) : 0;
      tramp.userData.toile.scale.y = 1 - 0.35 * s;
      voiture.position.set(cx, cy, cz);
      voiture.rotation.set(tangage, 0, roulis);
      voiture.userData.flammes.scale.setScalar(tl > 4 ? 1 + 0.2 * Math.sin(tl * 30) : 0.001);
      voiture.visible = !generique;
      // Caméra : suit la voiture par l'arrière, puis un plan serré sur le visage
      const camPos = tl < 4 ? v3(cx + 3, cy + 3, cz - 12) : v3(cx + 2, cy + 4, cz - 15);
      const cible = v3(cx, cy + 1.2, cz + 5);
      if (tl >= SCARE && tl < SCARE_FIN) {
        if (!scare) {
          scare = true;
          jouerCri();
          const flash = $("flashFin"); flash.classList.add("on"); setTimeout(() => flash.classList.remove("on"), 90);
        }
        const dir = cible.clone().sub(camPos).normalize();
        visage.position.copy(camPos).addScaledVector(dir, 2.6);
        visage.lookAt(camPos);
        visage.visible = true;
        visage.scale.setScalar(1 + 0.06 * Math.sin(tl * 40));
        const secousse = (SCARE_FIN - tl) * 0.18;
        camPos.add(v3((Math.random() - 0.5) * secousse, (Math.random() - 0.5) * secousse, 0));
      } else visage.visible = false;
      cine = { pos: camPos, cible };
      if (tl >= NOIR && !noir) { noir = true; $("noirFin").classList.add("on"); }
      if (tl >= GENERIQUE && !generique) {
        generique = true;
        $("noirFin").classList.remove("on");
        montrerGenerique();
      }
    },
    quitter() {
      arreterMusique(); cacherGenerique(); $("flashFin").classList.remove("on"); $("noirFin").classList.remove("on");
      $("hud").style.visibility = $("cardsPill").style.visibility = $("minimap").style.visibility = "";
    },
  };
}

/* ---------- Générique ---------- */
function montrerGenerique() {
  const el = $("generique");
  el.hidden = false;
  requestAnimationFrame(() => el.classList.add("on"));
  jouerMusique();
  $("genRetour").focus();
  announce("Générique de fin. Appuyez sur Entrée pour revenir au hall.");
}
function cacherGenerique() {
  const el = $("generique");
  if (!el || el.hidden) return;
  el.classList.remove("on");
  el.hidden = true;
}
const estOuvertGenerique = () => { const el = $("generique"); return !!el && !el.hidden; };

// Retour au Hall of Fame après le générique
function retourHall() {
  if (FIN.sortie) return;
  FIN.sortie = true;
  cacherGenerique(); arreterMusique();
  fondu("#1b160c", () => { FIN.sortie = false; charger(hall3D, { x: 0, z: HALL3.Z - 2, ang: Math.PI }); });
}

// Lancement depuis le bouton du Hall of Fame
function lancerFinale() {
  if (FIN.enCours) return;
  FIN.enCours = true;
  joueur.bloque = true;
  audio();   // le son est autorisé après un geste du visiteur (la touche E)
  fondu("#000", () => { FIN.enCours = false; charger(finale3D, { x: 0, z: 0, ang: 0 }); });
}

// Écouteur délégué : le bouton est dans le DOM après ce script
document.addEventListener("click", (e) => { if (e.target && e.target.id === "genRetour") retourHall(); });
