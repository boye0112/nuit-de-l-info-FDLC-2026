/* ==========================================================
   TEXTURES 3D : tout est dessiné en code sur des canvas
   (aucune image externe), puis posé sur les objets three.js.
   Palette « musée futuriste » : graphite, blanc cassé, lumière
   froide et couleurs des thèmes adoucies.
   ========================================================== */
const PALETTE = {
  nuit: 0x0d1219,          // fond et brouillard
  sol: "#1a2029",
  solJoint: "rgba(170,200,225,.13)",
  mur: "#c9d0d8",
  murSombre: "#2a313b",
  lumiere: 0xbfe6f5,       // bandeaux lumineux (blanc bleuté)
  lumiereCss: "#bfe6f5",
  champagne: 0xc9b98f,     // métal doré discret
  laser: 0xff6b6b,
};

// Mélange deux couleurs « #rrggbb » (t = 0 : a, t = 1 : b)
function mixHex(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return "#" + ((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, "0");
}
const hexNum = (css) => parseInt(css.slice(1), 16);
// Couleur d'un thème adoucie (moins saturée) pour les lumières et le décor
const doux = (th, t = 0.5) => mixHex(th.cssColor, "#9aa7b6", t);
// Version pour les tubes lumineux (matériaux sans éclairage, donc plus voyants) : encore atténuée
const tube = (th) => hexNum(mixHex(doux(th), "#1a2029", 0.3));

/* ---------- Sol, murs, plafond ---------- */
function dessinerSol(c, w, h, tuiles, base = PALETTE.sol, joint = PALETTE.solJoint) {
  const T = w / tuiles;
  for (let y = 0; y < h; y += T) for (let x = 0; x < w; x += T) {
    const v = (rand() - 0.5) * 0.06;
    c.fillStyle = mixHex(base, v > 0 ? "#3a4452" : "#0b0f15", Math.abs(v) * 4);
    c.fillRect(x, y, T, T);
    c.fillStyle = linear(c, x, y, x + T, y + T, [[0, "rgba(255,255,255,.03)"], [1, "rgba(0,0,0,.05)"]]);
    c.fillRect(x, y, T, T);
  }
  c.strokeStyle = joint; c.lineWidth = 1.5;
  for (let x = 0; x <= w; x += T) line(c, [[x, 0], [x, h]]);
  for (let y = 0; y <= h; y += T) line(c, [[0, y], [w, y]]);
}

function dessinerMur(c, w, h, base = PALETTE.mur, panneaux = 8) {
  c.fillStyle = linear(c, 0, 0, 0, h, [[0, mixHex(base, "#ffffff", 0.08)], [1, mixHex(base, "#000000", 0.12)]]);
  c.fillRect(0, 0, w, h);
  const P = w / panneaux;
  for (let i = 0; i < panneaux; i++) {
    c.fillStyle = `rgba(0,0,0,${0.015 + rand() * 0.03})`; c.fillRect(i * P + 3, 0, P - 6, h);
    c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(i * P, 0, 2, h);
    c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(i * P + 2, 0, 1, h);
  }
  // Soubassement plus sombre
  c.fillStyle = mixHex(base, "#000000", 0.55); c.fillRect(0, h * 0.86, w, h * 0.14);
  c.fillStyle = "rgba(255,255,255,.15)"; c.fillRect(0, h * 0.86, w, 2);
}

/* ---------- Enseigne : texte clair sur panneau sombre, liseré de couleur ---------- */
function dessinerEnseigne(c, w, h, titre, sous, couleur) {
  rr(c, 4, 4, w - 8, h - 8, 18);
  c.fillStyle = "rgba(10,14,20,.92)"; c.fill();
  c.strokeStyle = couleur; c.lineWidth = 3; c.stroke();
  c.textAlign = "center"; c.textBaseline = "middle";
  c.save(); c.shadowColor = couleur; c.shadowBlur = 14;
  let fs = Math.round(h * (sous ? 0.36 : 0.5));
  c.font = `600 ${fs}px ${SANS}`;
  while (c.measureText(titre).width > w - 50 && fs > 12) c.font = `600 ${--fs}px ${SANS}`;
  c.fillStyle = "#eef4fa"; c.fillText(titre, w / 2, sous ? h * 0.4 : h / 2);
  c.restore();
  if (sous) { c.font = `500 ${Math.round(h * 0.17)}px ${SANS}`; c.fillStyle = couleur; c.fillText(sous, w / 2, h * 0.74); }
}

/* ---------- Écran d'information d'un thème (mur de la plaza) ---------- */
function dessinerEcranTheme(c, w, h, th) {
  c.fillStyle = linear(c, 0, 0, 0, h, [[0, "#0f1620"], [1, "#0a0e14"]]); c.fillRect(0, 0, w, h);
  c.fillStyle = radial(c, w / 2, h * 0.42, 4, h * 0.6, [[0, hexA(doux(th), 0.35)], [1, "rgba(0,0,0,0)"]]); c.fillRect(0, 0, w, h);
  c.fillStyle = "rgba(255,255,255,.03)"; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1);
  c.save(); c.translate(w / 2, h * 0.42); c.scale(2.2, 2.2); c.shadowColor = doux(th); c.shadowBlur = 8;
  drawIcon(c, th.id, 0, 0, "#e8f0f8"); c.restore();
  c.fillStyle = "#dfe8f2"; c.font = `600 ${Math.round(h * 0.09)}px ${SANS}`; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(th.short, w / 2, h * 0.82);
  c.strokeStyle = hexA(doux(th), 0.8); c.lineWidth = 3; c.strokeRect(1.5, 1.5, w - 3, h - 3);
}

/* ---------- Cartes d'accès ---------- */
function dessinerDosCarte(c, w, h) {
  rr(c, 2, 2, w - 4, h - 4, 18); c.fillStyle = "#f4efe4"; c.fill();
  rr(c, 12, 12, w - 24, h - 24, 12); c.fillStyle = linear(c, 0, 0, w, h, [[0, "#8e1a22"], [1, "#5a0d14"]]); c.fill();
  c.save(); rr(c, 12, 12, w - 24, h - 24, 12); c.clip();
  c.strokeStyle = "rgba(245,200,105,.28)"; c.lineWidth = 1.2;
  for (let k = -h; k < w + h; k += 14) { line(c, [[k, 0], [k + h, h]]); line(c, [[k + h, 0], [k, h]]); }
  c.restore();
  c.strokeStyle = "#d4af37"; c.lineWidth = 3; rr(c, 20, 20, w - 40, h - 40, 10); c.stroke();
  circ(c, w / 2, h / 2, 46); c.fillStyle = "#3a0a10"; c.fill(); c.lineWidth = 2; c.stroke();
  c.fillStyle = "#f5c869"; c.font = `700 28px ${SERIF}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("2046", w / 2, h / 2 - 4);
  c.font = `600 11px ${SANS}`; c.fillText("♠ ♥ ♣ ♦", w / 2, h / 2 + 22);
}
function dessinerFaceCarte(c, w, h, th) {
  rr(c, 2, 2, w - 4, h - 4, 18); c.fillStyle = linear(c, 0, 0, 0, h, [[0, "#f6f3ea"], [1, "#e2ddd0"]]); c.fill();
  c.strokeStyle = th.cssColor; c.lineWidth = 4; rr(c, 12, 12, w - 24, h - 24, 12); c.stroke();
  c.fillStyle = hexA(th.cssColor, 0.18); circ(c, w / 2, 120, 68); c.fill();
  c.save(); c.translate(w / 2, 120); c.scale(2, 2); drawIcon(c, th.id, 0, 0, mixHex(th.cssColor, "#1a2029", 0.25)); c.restore();
  c.fillStyle = "#1f2630"; c.font = `700 24px ${SERIF}`; c.textAlign = "center"; c.textBaseline = "middle";
  const lignes = wrapLines(c, th.name, w - 40);
  lignes.forEach((l, i) => c.fillText(l, w / 2, 240 + (i - (lignes.length - 1) / 2) * 28));
  c.fillStyle = "#5b6672"; c.font = `600 12px ${SANS}`; c.fillText("CARTE D'ACCÈS", w / 2, 292);
}

/* ---------- Tableau d'un objet exposé : fond du thème + dessin ART (prévu sur 80 x 80) ---------- */
function dessinerTableau(c, w, h, item, th) {
  c.fillStyle = linear(c, 0, 0, w, h, [[0, th.darkHex], [0.55, th.wallTop], [1, "#070a10"]]); c.fillRect(0, 0, w, h);
  c.fillStyle = radial(c, w / 2, h / 2, 4, Math.max(w, h) * 0.65, [[0, hexA(doux(th, 0.2), 0.4)], [1, "rgba(0,0,0,0)"]]); c.fillRect(0, 0, w, h);
  const draw = ART[item.art];
  if (draw) {
    const s = Math.min(w, h) / 92;
    c.save(); c.translate(w / 2 - 40 * s, h / 2 - 40 * s); c.scale(s, s);
    c.lineCap = "round"; c.lineJoin = "round"; draw(c); c.restore();
  } else drawIcon(c, th.id, w / 2, h / 2, th.cssColor);
  c.fillStyle = "rgba(255,255,255,.025)"; for (let y = 0; y < h; y += 3) c.fillRect(0, y, w, 1);
}

/* ---------- Cartel sous un tableau ---------- */
function dessinerCartel(c, w, h, n, item, th, vu) {
  rr(c, 2, 2, w - 4, h - 4, 10); c.fillStyle = "rgba(14,18,25,.94)"; c.fill();
  c.fillStyle = doux(th); c.fillRect(2, 10, 6, h - 20);
  c.textBaseline = "middle"; c.textAlign = "left";
  c.fillStyle = "#eef4fa"; c.font = `700 30px ${SERIF}`;
  let t = `${n}. ${item.name}`;
  while (c.measureText(t).width > w - 80 && t.length > 4) t = t.slice(0, -2) + "…";
  c.fillText(t, 24, h * 0.36);
  c.fillStyle = "#9fb0c2"; c.font = `500 20px ${SANS}`; c.fillText(item.date, 24, h * 0.72);
  if (vu) { c.fillStyle = doux(th); c.font = `700 30px ${SANS}`; c.textAlign = "right"; c.fillText("✓", w - 20, h * 0.36); }
}

/* ---------- Hologramme : icône du thème sur fond transparent ---------- */
function dessinerHolo(c, w, h, id, couleur) {
  c.save(); c.translate(w / 2, h / 2); c.scale(w / 70, w / 70);
  c.shadowColor = couleur; c.shadowBlur = 6; drawIcon(c, id, 0, 0, couleur); c.restore();
}

/* ---------- Dessus de la table du croupier : feutre vert, filets dorés ---------- */
function dessinerTapis(c, w, h) {
  c.fillStyle = radial(c, w / 2, h / 2, 10, w * 0.6, [[0, "#146b47"], [0.7, "#0e5236"], [1, "#0a3a26"]]); c.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${rand() < 0.5 ? "0,0,0" : "255,255,255"},${rand() * 0.05})`; c.fillRect(rand() * w, rand() * h, 1.5, 1.5); }
  c.strokeStyle = "rgba(245,200,105,.7)"; c.lineWidth = 3; ell(c, w / 2, h / 2, w * 0.4, h * 0.38); c.stroke();
  c.strokeStyle = "rgba(245,200,105,.3)"; c.lineWidth = 1.5; ell(c, w / 2, h / 2, w * 0.36, h * 0.33); c.stroke();
  [-1, 0, 1].forEach((k) => { rr(c, w / 2 + k * 150 - 40, h * 0.6, 80, 116, 10); c.strokeStyle = "rgba(245,200,105,.45)"; c.lineWidth = 2; c.stroke(); });
  c.fillStyle = "rgba(245,200,105,.55)"; c.font = `italic 600 34px ${SERIF}`; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText("Une nuit au Casino", w / 2, h * 0.27);
  c.font = `600 18px ${SANS}`; c.fillText("LE CROUPIER DISTRIBUE LES CARTES D'ACCÈS", w / 2, h * 0.37);
}

/* ==========================================================
   RUE ET FAÇADE DU CASINO
   ========================================================== */
function dessinerAsphalte(c, w, h) {
  c.fillStyle = "#16181c"; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 26000; i++) { const v = rand(); c.fillStyle = `rgba(${v < 0.5 ? "0,0,0" : "190,190,200"},${rand() * 0.09})`; c.fillRect(rand() * w, rand() * h, 2, 2); }
  // Flaques : plus claires (elles brillent sous les lampadaires)
  for (let i = 0; i < 9; i++) { c.fillStyle = radial(c, rand() * w, rand() * h, 2, 30 + rand() * 60, [[0, "rgba(120,130,150,.22)"], [1, "rgba(120,130,150,0)"]]); c.fillRect(0, 0, w, h); }
}
function dessinerTrottoir(c, w, h) {
  c.fillStyle = "#3a3a3e"; c.fillRect(0, 0, w, h);
  const T = w / 8;
  for (let y = 0; y < h; y += T) for (let x = 0; x < w; x += T) {
    c.fillStyle = `rgba(${rand() < 0.5 ? "0,0,0" : "255,255,255"},${rand() * 0.07})`; c.fillRect(x + 2, y + 2, T - 4, T - 4);
  }
  c.strokeStyle = "rgba(0,0,0,.55)"; c.lineWidth = 3;
  for (let x = 0; x <= w; x += T) line(c, [[x, 0], [x, h]]);
  for (let y = 0; y <= h; y += T) line(c, [[0, y], [w, y]]);
}
// Façade d'immeuble : briques sombres et fenêtres, certaines allumées
function dessinerImmeuble(c, w, h, base, graine) {
  const r = mulberry32(graine);
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 6) for (let x = (y / 6) % 2 ? 0 : 7; x < w; x += 14) { c.fillStyle = `rgba(0,0,0,${0.08 + r() * 0.12})`; c.fillRect(x, y, 13, 5); }
  const cols = 5, rows = Math.round(h / (w / cols) * 0.9);
  const cw = w / cols, ch = h / rows;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const x = i * cw + cw * 0.22, y = j * ch + ch * 0.2, ww = cw * 0.56, hh = ch * 0.55;
    const allume = r() < 0.38;
    c.fillStyle = allume ? linear(c, 0, y, 0, y + hh, [[0, r() < 0.5 ? "#ffd89a" : "#f6e7c8"], [1, "#c98a3c"]]) : "#0d1016";
    c.fillRect(x, y, ww, hh);
    if (allume && r() < 0.5) { c.fillStyle = "rgba(60,30,10,.5)"; c.fillRect(x, y, ww * (0.3 + r() * 0.4), hh); }
    c.fillStyle = "rgba(0,0,0,.6)"; c.fillRect(x + ww / 2 - 1, y, 2, hh); c.fillRect(x - 3, y + hh, ww + 6, 4);
  }
}
// Enseigne du casino (d'après la maquette : panneau prune, cadre doré, lettres lumineuses)
function dessinerEnseigneCasino(c, w, h) {
  rr(c, 6, 6, w - 12, h - 12, 40); c.fillStyle = "#140a18"; c.fill();
  c.lineWidth = 12; c.strokeStyle = GOLD(c, 0, w); c.stroke();
  c.textAlign = "center"; c.textBaseline = "middle";
  c.save(); c.shadowColor = "#e53935"; c.shadowBlur = 28;
  c.font = `italic 900 ${Math.round(h * 0.36)}px ${SERIF}`;
  c.fillStyle = "#fff0f0"; c.fillText("Une nuit au Casino", w / 2, h * 0.44);
  c.shadowBlur = 10; c.fillText("Une nuit au Casino", w / 2, h * 0.44);
  c.restore();
  c.font = `700 ${Math.round(h * 0.11)}px ${SANS}`; c.fillStyle = "#f5c869";
  c.fillText("M U S E U M   2 0 4 6", w / 2, h * 0.78);
}
// Battant de porte rouge avec moulures dorées (cote : -1 gauche, 1 droite)
function dessinerPorteCasino(c, w, h, cote) {
  c.fillStyle = linear(c, 0, 0, w, 0, cote < 0 ? [[0, "#4a0d12"], [1, "#7a1219"]] : [[0, "#7a1219"], [1, "#4a0d12"]]); c.fillRect(0, 0, w, h);
  c.strokeStyle = "rgba(212,175,55,.75)"; c.lineWidth = 6;
  const m = w * 0.14;
  c.beginPath(); c.moveTo(m, h * 0.5); c.lineTo(m, h * 0.2); c.quadraticCurveTo(m, m, w / 2, m); c.quadraticCurveTo(w - m, m, w - m, h * 0.2); c.lineTo(w - m, h * 0.5); c.closePath(); c.stroke();
  rr(c, m, h * 0.55, w - 2 * m, h * 0.38, 8); c.stroke();
  c.fillStyle = "#f5c869"; circ(c, cote < 0 ? w - 14 : 14, h * 0.52, 7); c.fill();
}
function dessinerLueurPorte(c, w, h) {
  c.fillStyle = radial(c, w / 2, h * 0.6, 4, h * 0.7, [[0, "#ffe3a3"], [0.45, "#f5a623"], [1, "#5a2a00"]]); c.fillRect(0, 0, w, h);
  c.fillStyle = "rgba(90,42,0,.55)"; c.font = `700 ${Math.round(w * 0.16)}px ${SERIF}`; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText("♠ ♥ ♣ ♦", w / 2, h * 0.5);
}
// Plaque dorée cliquable : « Entrer dans le casino »
function dessinerPlaque(c, w, h, survol) {
  rr(c, 4, 4, w - 8, h - 8, (h - 8) / 2);
  c.fillStyle = linear(c, 0, 0, 0, h, [[0, "#f5c869"], [0.55, "#d4af37"], [1, "#9c7a12"]]); c.fill();
  c.lineWidth = 5; c.strokeStyle = survol ? "#fffbe9" : "#ffe3a3"; c.stroke();
  c.fillStyle = "#2a0a0e"; c.font = `700 ${Math.round(h * 0.3)}px ${SERIF}`; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText("♦ Entrer dans le casino ♦", w / 2, h / 2 + 2);
}
// Bulle de dialogue (maquette : fond prune, bord rouge, pointe à gauche)
function dessinerBulleParole(c, w, h, texte) {
  const x0 = 30;
  rr(c, x0, 6, w - x0 - 6, h - 12, 26); c.fillStyle = "#2a182e"; c.fill();
  c.lineWidth = 5; c.strokeStyle = "#e53935"; c.stroke();
  c.beginPath(); c.moveTo(x0 + 2, h * 0.38); c.lineTo(4, h * 0.5); c.lineTo(x0 + 2, h * 0.62); c.fillStyle = "#e53935"; c.fill();
  c.fillStyle = "#fff8f0"; c.font = `600 ${Math.round(h * 0.25)}px ${SERIF}`; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(texte, (w + x0) / 2, h / 2 + 2);
}

/* ==========================================================
   INTÉRIEUR DU CASINO
   ========================================================== */
// Moquette de casino : bordeaux, motifs dorés et turquoise (se répète sans raccord visible)
function dessinerMoquette(c, w, h) {
  c.fillStyle = "#4a0f1a"; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 8000; i++) { c.fillStyle = `rgba(${rand() < 0.5 ? "0,0,0" : "255,220,200"},${rand() * 0.06})`; c.fillRect(rand() * w, rand() * h, 2, 2); }
  const T = w / 2;
  for (let y = 0; y < h; y += T) for (let x = 0; x < w; x += T) {
    const cx = x + T / 2, cy = y + T / 2;
    c.strokeStyle = "rgba(214,170,80,.6)"; c.lineWidth = 4;
    poly(c, [[cx, cy - T * 0.42], [cx + T * 0.42, cy], [cx, cy + T * 0.42], [cx - T * 0.42, cy]]); c.stroke();
    c.strokeStyle = "rgba(40,120,120,.55)"; c.lineWidth = 3;
    circ(c, cx, cy, T * 0.2); c.stroke();
    c.fillStyle = "rgba(214,170,80,.55)"; star(c, cx, cy, T * 0.1); c.fill();
    [[x, y], [x + T, y], [x, y + T], [x + T, y + T]].forEach(([px, py]) => { c.fillStyle = "rgba(40,120,120,.5)"; circ(c, px, py, T * 0.08); c.fill(); });
  }
}
// Boiseries sombres en bas, tenture damassée en haut, filets dorés
function dessinerBoiserie(c, w, h) {
  c.fillStyle = linear(c, 0, 0, 0, h, [[0, "#2a1218"], [1, "#1c0b10"]]); c.fillRect(0, 0, w, h * 0.6);
  for (let y = 20; y < h * 0.6; y += 60) for (let x = (y / 60) % 2 ? 0 : 40; x < w; x += 80) {
    c.fillStyle = "rgba(214,170,80,.12)"; poly(c, [[x, y - 18], [x + 12, y], [x, y + 18], [x - 12, y]]); c.fill();
  }
  c.fillStyle = linear(c, 0, h * 0.6, 0, h, [[0, "#3b2317"], [1, "#22130b"]]); c.fillRect(0, h * 0.6, w, h * 0.4);
  const P = w / 6;
  for (let i = 0; i < 6; i++) {
    c.strokeStyle = "rgba(214,170,80,.55)"; c.lineWidth = 2; c.strokeRect(i * P + 12, h * 0.66, P - 24, h * 0.27);
    for (let k = 0; k < 14; k++) { c.strokeStyle = `rgba(0,0,0,${0.08 + rand() * 0.1})`; c.lineWidth = 1; line(c, [[i * P + 16, h * 0.67 + k * 8], [i * P + P - 16, h * 0.67 + k * 8 + (rand() - 0.5) * 4]]); }
  }
  c.fillStyle = GOLD(c, 0, w); c.fillRect(0, h * 0.6 - 4, w, 8); c.fillRect(0, h - 6, w, 6);
}
// Bande de symboles d'un rouleau de machine à sous (défile verticalement)
const SYMBOLES = ["7", "♥", "★", "BAR", "♦", "♣", "2046", "♠"];
function dessinerRouleaux(c, w, h) {
  const n = SYMBOLES.length, H = h / n;
  SYMBOLES.forEach((sy, i) => {
    c.fillStyle = i % 2 ? "#f7f2e6" : "#ece5d4"; c.fillRect(0, i * H, w, H);
    c.fillStyle = ["7", "♥", "♦"].includes(sy) ? "#c62828" : sy === "★" || sy === "2046" ? "#b8860b" : "#1d2430";
    c.font = `900 ${sy.length > 2 ? Math.round(H * 0.32) : Math.round(H * 0.62)}px ${SERIF}`; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(sy, w / 2, i * H + H / 2 + 2);
  });
}
function dessinerFrontonMachine(c, w, h, titre, couleur) {
  rr(c, 4, 4, w - 8, h - 8, 22); c.fillStyle = linear(c, 0, 0, 0, h, [[0, mixHex(couleur, "#000000", 0.25)], [1, mixHex(couleur, "#000000", 0.7)]]); c.fill();
  c.lineWidth = 6; c.strokeStyle = "#f5c869"; c.stroke();
  c.save(); c.shadowColor = "#fff2c4"; c.shadowBlur = 14;
  c.fillStyle = "#fff6dc"; c.font = `900 ${Math.round(h * 0.42)}px ${SERIF}`; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(titre, w / 2, h / 2 + 3); c.restore();
}
// Roue de roulette vue de dessus (ordre européen des numéros)
const ROUE = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
function dessinerRoue(c, w, h) {
  const cx = w / 2, cy = h / 2, R = w / 2 - 2, n = ROUE.length;
  c.fillStyle = "#3b2317"; circ(c, cx, cy, R); c.fill();
  ROUE.forEach((num, i) => {
    const a0 = (i / n) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2;
    c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R * 0.86, a0, a1); c.closePath();
    c.fillStyle = num === 0 ? "#1f7a4a" : i % 2 ? "#b71c1c" : "#15171c"; c.fill();
    c.save(); c.translate(cx, cy); c.rotate((a0 + a1) / 2 + Math.PI / 2);
    c.fillStyle = "#f4efe4"; c.font = `700 ${Math.round(R * 0.08)}px ${SANS}`; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(String(num), 0, -R * 0.78); c.restore();
  });
  c.fillStyle = radial(c, cx, cy, 4, R * 0.62, [[0, "#f0cf7a"], [0.35, "#8a6420"], [1, "#3b2317"]]); circ(c, cx, cy, R * 0.6); c.fill();
  c.strokeStyle = "#d4af37"; c.lineWidth = 3; circ(c, cx, cy, R * 0.6); c.stroke(); circ(c, cx, cy, R * 0.86); c.stroke();
}
function dessinerTapisRoulette(c, w, h) {
  c.fillStyle = "#0e5236"; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 5000; i++) { c.fillStyle = `rgba(0,0,0,${rand() * 0.06})`; c.fillRect(rand() * w, rand() * h, 1.5, 1.5); }
  const x0 = w * 0.38, cw = (w * 0.58) / 12, ch = (h * 0.7) / 3, y0 = h * 0.15;
  c.strokeStyle = "rgba(245,235,215,.8)"; c.lineWidth = 2; c.textAlign = "center"; c.textBaseline = "middle";
  for (let col = 0; col < 12; col++) for (let row = 0; row < 3; row++) {
    const num = col * 3 + (3 - row), rouge = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36].includes(num);
    const x = x0 + col * cw, y = y0 + row * ch;
    c.strokeRect(x, y, cw, ch);
    c.fillStyle = rouge ? "#c62828" : "#15171c"; circ(c, x + cw / 2, y + ch / 2, Math.min(cw, ch) * 0.32); c.fill();
    c.fillStyle = "#f4efe4"; c.font = `700 ${Math.round(ch * 0.26)}px ${SANS}`; c.fillText(String(num), x + cw / 2, y + ch / 2 + 1);
  }
  c.strokeRect(x0 - cw, y0, cw, ch * 3); c.fillStyle = "#1f7a4a"; c.fillRect(x0 - cw + 2, y0 + 2, cw - 4, ch * 3 - 4);
  c.fillStyle = "#f4efe4"; c.fillText("0", x0 - cw / 2, y0 + ch * 1.5);
}

/* ==========================================================
   OBJETS DES SALLES
   ========================================================== */
// Électrocardiogramme qui défile (se répète horizontalement)
function dessinerECG(c, w, h) {
  c.fillStyle = "#06120e"; c.fillRect(0, 0, w, h);
  c.strokeStyle = "rgba(80,200,140,.15)"; c.lineWidth = 1;
  for (let x = 0; x < w; x += 16) line(c, [[x, 0], [x, h]]);
  for (let y = 0; y < h; y += 16) line(c, [[0, y], [w, y]]);
  c.strokeStyle = "#5ff0a8"; c.lineWidth = 3; c.shadowColor = "#5ff0a8"; c.shadowBlur = 8;
  const m = h / 2, p = w / 2, pts = [];
  for (let k = 0; k < 2; k++) {
    const o = k * p;
    pts.push([o, m], [o + p * 0.3, m], [o + p * 0.36, m - h * 0.08], [o + p * 0.42, m], [o + p * 0.48, m], [o + p * 0.52, m + h * 0.1],
      [o + p * 0.56, m - h * 0.38], [o + p * 0.6, m + h * 0.2], [o + p * 0.64, m], [o + p * 0.78, m], [o + p * 0.86, m - h * 0.12], [o + p * 0.94, m], [o + p, m]);
  }
  line(c, pts);
}
// Tableau noir des sciences
function dessinerTableauNoir(c, w, h) {
  c.fillStyle = "#1e2a24"; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(255,255,255,${rand() * 0.04})`; c.fillRect(rand() * w, rand() * h, 2, 2); }
  c.fillStyle = "rgba(240,240,230,.88)"; c.textAlign = "center"; c.textBaseline = "middle";
  c.font = `italic 700 ${Math.round(h * 0.22)}px ${SERIF}`; c.fillText("E = mc²", w * 0.32, h * 0.35);
  c.font = `italic 600 ${Math.round(h * 0.1)}px ${SERIF}`;
  c.fillText("F = m · a", w * 0.75, h * 0.25); c.fillText("H₂O", w * 0.72, h * 0.55); c.fillText("c ≈ 300 000 km/s", w * 0.35, h * 0.72);
  c.strokeStyle = "rgba(240,240,230,.6)"; c.lineWidth = 3;
  circ(c, w * 0.85, h * 0.78, h * 0.1); c.stroke(); ell(c, w * 0.85, h * 0.78, h * 0.18, h * 0.06); c.stroke();
}
// Planète (bandes et cratères simples)
function dessinerPlanete(c, w, h, base, bandes) {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 4) { c.fillStyle = `rgba(${bandes ? "255,240,220" : "0,0,0"},${(Math.sin(y * 0.11) * 0.5 + 0.5) * (bandes ? 0.18 : 0.05)})`; c.fillRect(0, y, w, 4); }
  if (!bandes) for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(0,0,0,${0.08 + rand() * 0.12})`; circ(c, rand() * w, rand() * h, 3 + rand() * 9); c.fill(); }
}
// Couloirs d'une piste d'athlétisme
function dessinerPiste(c, w, h) {
  c.fillStyle = "#9c3b2a"; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 6000; i++) { c.fillStyle = `rgba(0,0,0,${rand() * 0.1})`; c.fillRect(rand() * w, rand() * h, 2, 2); }
  c.fillStyle = "rgba(255,255,255,.85)";
  for (let k = 0; k <= 4; k++) c.fillRect(0, (k * h) / 4 - (k === 4 ? 4 : 0), w, 4);
  c.font = `700 ${Math.round(h * 0.12)}px ${SANS}`; c.textAlign = "center"; c.textBaseline = "middle";
  for (let k = 0; k < 4; k++) c.fillText(String(k + 1), w * 0.06, (k + 0.5) * h / 4);
}
