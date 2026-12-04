/* ==========================================================
   OUTILS DE DESSIN : toutes les textures sont générées en code
   (aucune image externe, conformément au plan d'équipe)
   ========================================================== */
const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(2046);   // aléatoire fixe : le décor est identique à chaque chargement

function rr(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function linear(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, col]) => g.addColorStop(o, col)); return g;
}
function radial(c, x, y, r0, r1, stops) {
  const g = c.createRadialGradient(x, y, r0, x, y, r1);
  stops.forEach(([o, col]) => g.addColorStop(o, col)); return g;
}
function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
}
function grain(c, x, y, w, h, amt) {
  const d = c.getImageData(x, y, w, h), a = d.data;
  for (let i = 0; i < a.length; i += 4) {
    if (a[i + 3] === 0) continue;
    const n = (rand() - 0.5) * amt * 255;
    a[i] += n; a[i + 1] += n; a[i + 2] += n;
  }
  c.putImageData(d, x, y);
}
function ell(c, x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); }
function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); }
function line(c, pts) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }
function poly(c, pts) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); }
// Couleurs néon (style casino de Las Vegas, version 2046)
const NEON = { pink: "#ff2bd6", cyan: "#22d3ee", yellow: "#ffe14d", violet: "#a855f7", red: "#ff3864", green: "#39ff88" };
// Tube néon : halo large, tube coloré, cœur blanc. path() construit le tracé (sans le dessiner).
function neon(c, col, width, path) {
  c.save(); c.lineCap = "round"; c.lineJoin = "round"; c.shadowColor = col; c.strokeStyle = col;
  [[width * 5, 0.14, 26], [width * 2.2, 0.45, 14], [width, 1, 8]].forEach(([lw, a, blur]) => {
    c.globalAlpha = a; c.lineWidth = lw; c.shadowBlur = blur; path(); c.stroke();
  });
  c.globalAlpha = 1; c.shadowBlur = 4; c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = Math.max(0.8, width * 0.4); path(); c.stroke();
  c.restore();
}
// Texte en tube néon (lettres creuses lumineuses)
function neonText(c, str, x, y, font, col) {
  c.save(); c.font = font; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round"; c.shadowColor = col; c.strokeStyle = col;
  [[7, 0.35, 24], [3.2, 1, 10]].forEach(([lw, a, blur]) => { c.globalAlpha = a; c.lineWidth = lw; c.shadowBlur = blur; c.strokeText(str, x, y); });
  c.globalAlpha = 1; c.shadowBlur = 3; c.strokeStyle = "rgba(255,255,255,.95)"; c.lineWidth = 1.1; c.strokeText(str, x, y);
  c.restore();
}
function star(c, x, y, r) {
  c.beginPath();
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
  c.closePath();
}
const GOLD = (c, x0, x1) => linear(c, x0, 0, x1, 0, [[0, "#7a5518"], [0.5, "#f0cf7a"], [1, "#7a5518"]]);
const METAL = (c, x0, x1) => linear(c, x0, 0, x1, 0, [[0, "#6b7280"], [0.45, "#e5e7eb"], [1, "#4b5563"]]);

function chips(c, x, y, n, col) {
  for (let k = 0; k < n; k++) {
    const yy = y - k * 3;
    c.fillStyle = "rgba(0,0,0,.35)"; ell(c, x + 1, yy + 3, 9, 5); c.fill();
    c.fillStyle = col; ell(c, x, yy, 9, 5); c.fill();
    c.strokeStyle = "rgba(255,255,255,.75)"; c.setLineDash([2, 3]); c.lineWidth = 1.2;
    ell(c, x, yy, 6.5, 3.5); c.stroke(); c.setLineDash([]);
  }
}

function wrapLines(c, text, maxW) {
  const words = text.split(" "), lines = [];
  let cur = "";
  words.forEach((w) => {
    const test = cur ? cur + " " + w : w;
    if (c.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test;
  });
  if (cur) lines.push(cur);
  return lines;
}

/* ----------------------------------------------------------
   Icônes des cartes (une par thème)
   ---------------------------------------------------------- */
function drawIcon(c, id, x, y, col) {
  c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 3; c.lineCap = "round";
  if (id === "ia") {
    rr(c, x - 17, y - 17, 34, 34, 5); c.stroke();
    rr(c, x - 8, y - 8, 16, 16, 3); c.fill();
    for (let k = -1; k <= 1; k++) {
      const o = k * 9;
      line(c, [[x + o, y - 17], [x + o, y - 25]]); line(c, [[x + o, y + 17], [x + o, y + 25]]);
      line(c, [[x - 17, y + o], [x - 25, y + o]]); line(c, [[x + 17, y + o], [x + 25, y + o]]);
    }
  } else if (id === "medecine") {
    c.beginPath(); c.moveTo(x, y + 20); c.bezierCurveTo(x - 30, y, x - 18, y - 24, x, y - 10); c.bezierCurveTo(x + 18, y - 24, x + 30, y, x, y + 20); c.fill();
    c.strokeStyle = "#fff"; c.lineWidth = 2.5; line(c, [[x - 16, y - 2], [x - 6, y - 2], [x - 2, y - 10], [x + 3, y + 6], [x + 7, y - 2], [x + 16, y - 2]]);
  } else if (id === "espace") {
    circ(c, x, y, 14); c.fill();
    ell(c, x, y, 28, 8, -0.4); c.stroke();
    c.fillStyle = "#fff"; [[x - 26, y - 18], [x + 24, y + 20], [x + 20, y - 22]].forEach(([a, b]) => { circ(c, a, b, 1.6); c.fill(); });
  } else if (id === "climat") {
    c.beginPath(); c.moveTo(x, y + 22); c.quadraticCurveTo(x - 26, y - 4, x, y - 24); c.quadraticCurveTo(x + 26, y - 4, x, y + 22); c.fill();
    c.strokeStyle = "#fff"; c.lineWidth = 2; line(c, [[x, y + 20], [x, y - 16]]); line(c, [[x, y], [x - 8, y - 8]]); line(c, [[x, y + 8], [x + 9, y - 1]]);
  } else if (id === "sciences") {
    circ(c, x, y, 5); c.fill(); c.lineWidth = 2.5;
    [0, Math.PI / 3, -Math.PI / 3].forEach((r) => { ell(c, x, y, 26, 9, r); c.stroke(); });
  } else if (id === "tech") {
    rr(c, x - 12, y - 22, 24, 44, 4); c.stroke();
    c.lineWidth = 2; line(c, [[x - 4, y + 16], [x + 4, y + 16]]);
    [8, 14].forEach((r) => { c.beginPath(); c.arc(x, y + 4, r, -2.4, -0.74); c.stroke(); });
    circ(c, x, y + 4, 2.2); c.fill();
  } else {
    c.beginPath(); c.moveTo(x - 14, y - 20); c.lineTo(x + 14, y - 20); c.lineTo(x + 11, y); c.quadraticCurveTo(x, y + 10, x - 11, y); c.closePath(); c.fill();
    c.lineWidth = 3; c.beginPath(); c.arc(x - 15, y - 12, 6, Math.PI / 2, Math.PI * 1.5); c.stroke(); c.beginPath(); c.arc(x + 15, y - 12, 6, -Math.PI / 2, Math.PI / 2); c.stroke();
    c.fillRect(x - 3, y + 6, 6, 9); rr(c, x - 12, y + 14, 24, 7, 2); c.fill();
  }
}

/* ----------------------------------------------------------
   ART : objets exposés dans les vitrines (dessinés sur 80 x 80)
   ---------------------------------------------------------- */
const ART = {
  turing(c) {
    rr(c, 14, 12, 52, 40, 4); c.fillStyle = linear(c, 0, 12, 0, 52, [[0, "#e6e0cf"], [1, "#b9b19c"]]); c.fill();
    rr(c, 19, 17, 42, 28, 2); c.fillStyle = "#06140d"; c.fill();
    c.fillStyle = "#4ade80"; c.font = "bold 9px monospace"; c.fillText("> ?_", 23, 34);
    c.fillStyle = "rgba(74,222,128,.15)"; c.fillRect(19, 17, 42, 28);
    c.fillStyle = "#a59d88"; c.fillRect(35, 52, 10, 6);
    rr(c, 12, 58, 56, 12, 2); c.fillStyle = "#d4cdb9"; c.fill();
    c.fillStyle = "#8d8573"; for (let y = 60; y < 68; y += 4) for (let x = 15; x < 65; x += 5) c.fillRect(x, y, 3.5, 2.5);
  },
  chess(c) {
    for (let r = 0; r < 6; r++) for (let k = 0; k < 6; k++) { c.fillStyle = (r + k) % 2 ? "#5b3a1e" : "#ecdfc2"; c.fillRect(13 + k * 9, 20 + r * 9, 9, 9); }
    c.strokeStyle = "#3a2410"; c.lineWidth = 2; c.strokeRect(13, 20, 54, 54);
    c.fillStyle = "#111"; c.strokeStyle = "#ddd"; c.lineWidth = 1;
    rr(c, 31, 50, 18, 6, 2); c.fill(); c.stroke();
    poly(c, [[34, 50], [36, 30], [44, 30], [46, 50]]); c.fill(); c.stroke();
    circ(c, 40, 27, 5); c.fill(); c.stroke();
    c.fillRect(39, 12, 2, 12); c.fillRect(35, 16, 10, 2);
  },
  neural(c) {
    const L = [[16, [20, 40, 60]], [40, [14, 30, 50, 66]], [64, [28, 52]]];
    c.strokeStyle = "rgba(76,195,245,.45)"; c.lineWidth = 1;
    for (let l = 0; l < 2; l++) L[l][1].forEach((y1) => L[l + 1][1].forEach((y2) => line(c, [[L[l][0], y1], [L[l + 1][0], y2]])));
    L.forEach(([x, ys]) => ys.forEach((y) => {
      c.fillStyle = radial(c, x, y, 0, 9, [[0, "rgba(140,215,255,.9)"], [1, "rgba(58,176,255,0)"]]); c.fillRect(x - 9, y - 9, 18, 18);
      c.fillStyle = "#bfe6ff"; circ(c, x, y, 4); c.fill();
    }));
  },
  dna(c) {
    const cols = ["#f472b6", "#60a5fa", "#4ade80", "#facc15"];
    for (let y = 8, i = 0; y < 74; y += 5, i++) {
      const a = 40 + 18 * Math.sin(y * 0.14), b = 40 - 18 * Math.sin(y * 0.14);
      c.strokeStyle = cols[i % 4]; c.lineWidth = 2; line(c, [[a, y], [b, y]]);
    }
    [1, -1].forEach((s) => { c.strokeStyle = "#fce7f3"; c.lineWidth = 3; c.beginPath(); for (let y = 6; y < 76; y++) { const x = 40 + s * 18 * Math.sin(y * 0.14); y === 6 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); });
  },
  crispr(c) {
    [1, -1].forEach((s) => { c.strokeStyle = s > 0 ? "#f472b6" : "#fbcfe8"; c.lineWidth = 2.5; c.beginPath(); for (let x = 6; x < 74; x++) { const y = 22 + s * 7 * Math.sin(x * 0.22); x === 6 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); });
    c.strokeStyle = "#f87171"; c.setLineDash([3, 3]); c.lineWidth = 1.5; line(c, [[40, 8], [40, 36]]); c.setLineDash([]);
    c.strokeStyle = "#d1d5db"; c.lineWidth = 3.5; line(c, [[40, 36], [28, 58]]); line(c, [[40, 36], [52, 58]]);
    c.strokeStyle = "#f59e0b"; c.lineWidth = 3; [[25, 63], [55, 63]].forEach(([x, y]) => { circ(c, x, y, 7); c.stroke(); });
    c.fillStyle = "#6b7280"; circ(c, 40, 46, 2.5); c.fill();
  },
  vial(c) {
    [[26, 0.8, "#60a5fa"], [48, 1, "#f472b6"]].forEach(([x, s, col]) => {
      const h = 52 * s, top = 72 - h;
      c.fillStyle = col; c.globalAlpha = 0.8; rr(c, x - 7, top + h * 0.4, 14, h * 0.6, 5); c.fill(); c.globalAlpha = 1;
      c.strokeStyle = "rgba(230,245,255,.9)"; c.lineWidth = 2; rr(c, x - 7, top, 14, h, 5); c.stroke();
      c.fillStyle = "#e5e7eb"; rr(c, x - 9, top - 7, 18, 8, 2); c.fill();
      c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(x - 4, top + 4, 2, h - 10);
    });
  },
  sputnik(c) {
    c.strokeStyle = "#c7cbd3"; c.lineWidth = 1.5;
    [[8, 74], [22, 78], [58, 78], [72, 74]].forEach(([x, y]) => line(c, [[40, 34], [x, y]]));
    c.fillStyle = radial(c, 35, 28, 2, 16, [[0, "#ffffff"], [0.4, "#c8ccd4"], [1, "#5b616d"]]); circ(c, 40, 34, 14); c.fill();
    c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 1; line(c, [[26, 34], [54, 34]]);
  },
  lander(c) {
    c.strokeStyle = "#cbd5e1"; c.lineWidth = 2;
    [[22, 52, 10, 72], [58, 52, 70, 72], [32, 56, 28, 74], [48, 56, 52, 74]].forEach(([a, b, x, y]) => line(c, [[a, b], [x, y]]));
    c.fillStyle = "#cbd5e1"; [[10, 72], [70, 72], [28, 74], [52, 74]].forEach(([x, y]) => { ell(c, x, y + 1, 5, 2); c.fill(); });
    c.fillStyle = linear(c, 20, 0, 60, 0, [[0, "#8a6416"], [0.5, "#f5d06b"], [1, "#8a6416"]]);
    poly(c, [[24, 40], [56, 40], [60, 48], [56, 58], [24, 58], [20, 48]]); c.fill();
    c.fillStyle = "#9ca3af"; poly(c, [[28, 40], [30, 24], [50, 22], [54, 40]]); c.fill();
    c.fillStyle = "#1f2937"; poly(c, [[34, 30], [40, 26], [40, 34]]); c.fill();
    c.strokeStyle = "#e5e7eb"; c.lineWidth = 1; line(c, [[50, 22], [54, 12]]);
  },
  rover(c) {
    c.strokeStyle = "#6b7280"; c.lineWidth = 2; line(c, [[22, 56], [40, 44], [58, 56]]);
    c.fillStyle = "#111827"; [22, 40, 58].forEach((x) => { circ(c, x, 58, 7); c.fill(); });
    c.fillStyle = "#9ca3af"; [22, 40, 58].forEach((x) => { circ(c, x, 58, 2.5); c.fill(); });
    rr(c, 20, 36, 40, 12, 2); c.fillStyle = "#d1d5db"; c.fill();
    rr(c, 18, 30, 44, 7, 1); c.fillStyle = "#1e3a8a"; c.fill();
    c.strokeStyle = "rgba(147,197,253,.6)"; c.lineWidth = 0.8; for (let x = 22; x < 62; x += 5) line(c, [[x, 30], [x, 37]]);
    c.strokeStyle = "#9ca3af"; c.lineWidth = 1.5; line(c, [[52, 30], [52, 20]]); c.fillStyle = "#e5e7eb"; c.fillRect(48, 16, 8, 5);
    c.fillStyle = "rgba(194,65,12,.35)"; c.fillRect(6, 66, 68, 3);
  },
  report(c) {
    [[18, 54, "#0e7490"], [16, 44, "#155e75"], [20, 34, "#0891b2"]].forEach(([x, y, col]) => {
      rr(c, x, y, 46, 12, 2); c.fillStyle = col; c.fill();
      c.fillStyle = "#f8fafc"; c.fillRect(x + 42, y + 2, 3, 8);
    });
    rr(c, 22, 14, 38, 22, 2); c.fillStyle = "#f1f5f9"; c.fill();
    c.fillStyle = "#0e7490"; c.font = `bold 10px ${SERIF}`; c.textAlign = "center"; c.fillText("GIEC", 41, 24); c.font = "9px monospace"; c.fillText("1990", 41, 33);
  },
  treaty(c) {
    c.save(); c.translate(40, 40); c.rotate(-0.08);
    rr(c, -22, -30, 44, 60, 2); c.fillStyle = linear(c, 0, -30, 0, 30, [[0, "#fbf3dc"], [1, "#e4d5ae"]]); c.fill();
    c.strokeStyle = "rgba(80,60,30,.45)"; c.lineWidth = 1; for (let y = -20; y < 14; y += 5) line(c, [[-15, y], [15 - (y % 3) * 3, y]]);
    c.strokeStyle = "#1e3a8a"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-14, 20); c.bezierCurveTo(-8, 14, -4, 26, 2, 18); c.stroke();
    c.fillStyle = radial(c, 13, 20, 1, 9, [[0, "#ef4444"], [1, "#7f1d1d"]]); circ(c, 13, 20, 8); c.fill();
    c.restore();
  },
  globe(c) {
    c.save(); circ(c, 40, 36, 22); c.clip();
    c.fillStyle = radial(c, 34, 30, 2, 24, [[0, "#7cc4f5"], [1, "#1e4f8a"]]); c.fillRect(0, 0, 80, 80);
    c.fillStyle = "#4f9a3e"; ell(c, 30, 30, 9, 6, 0.5); c.fill(); ell(c, 50, 42, 7, 10, -0.3); c.fill(); ell(c, 36, 50, 5, 3); c.fill();
    c.restore();
    c.strokeStyle = "#c9a227"; c.lineWidth = 2; c.beginPath(); c.arc(40, 36, 25, 0.6, Math.PI * 2 - 0.6 + Math.PI); c.stroke();
    c.fillStyle = "#8a6416"; c.fillRect(38, 61, 4, 6); rr(c, 28, 66, 24, 5, 2); c.fill();
    c.fillStyle = "#bbf7d0"; c.font = "bold 9px system-ui"; c.textAlign = "center"; c.fillText("COP21", 40, 78);
  },
  radium(c) {
    c.fillStyle = radial(c, 40, 44, 2, 34, [[0, "rgba(190,255,120,.9)"], [1, "rgba(163,230,53,0)"]]); c.fillRect(0, 0, 80, 80);
    rr(c, 28, 26, 24, 40, 6); c.fillStyle = "rgba(220,255,200,.25)"; c.fill(); c.strokeStyle = "rgba(240,255,230,.9)"; c.lineWidth = 2; c.stroke();
    rr(c, 30, 46, 20, 18, 4); c.fillStyle = "#bef264"; c.fill();
    rr(c, 26, 18, 28, 9, 2); c.fillStyle = "#78716c"; c.fill();
    c.fillStyle = "#3f3f46"; c.font = `bold 8px ${SERIF}`; c.textAlign = "center"; c.fillText("Ra", 40, 58);
  },
  relativity(c) {
    rr(c, 8, 14, 64, 48, 3); c.fillStyle = "#1e3b2c"; c.fill(); c.strokeStyle = "#8b5a2b"; c.lineWidth = 4; c.stroke();
    c.fillStyle = "rgba(255,255,255,.92)"; c.font = `italic bold 15px ${SERIF}`; c.textAlign = "center"; c.fillText("E = mc²", 40, 44);
    c.fillStyle = "#e7e5e4"; c.fillRect(18, 64, 10, 3);
  },
  higgs(c) {
    c.lineWidth = 1.4;
    const cols = ["#fde047", "#a3e635", "#38bdf8", "#f472b6", "#fb923c"];
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2 + 0.2, len = 18 + (i * 7 % 17), bend = (i % 2 ? 1 : -1) * 0.25;
      c.strokeStyle = cols[i % 5]; c.beginPath(); c.moveTo(40, 40);
      c.quadraticCurveTo(40 + Math.cos(a + bend) * len * 0.6, 40 + Math.sin(a + bend) * len * 0.6, 40 + Math.cos(a) * len, 40 + Math.sin(a) * len); c.stroke();
    }
    c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1; circ(c, 40, 40, 30); c.stroke(); circ(c, 40, 40, 12); c.stroke();
    c.fillStyle = "#fff"; circ(c, 40, 40, 2.5); c.fill();
  },
  transistor(c) {
    c.strokeStyle = "#d1d5db"; c.lineWidth = 2.5; [30, 40, 50].forEach((x) => line(c, [[x, 44], [x, 74]]));
    c.fillStyle = "#1f2937"; c.beginPath(); c.moveTo(24, 46); c.lineTo(24, 26); c.arc(40, 26, 16, Math.PI, 0); c.lineTo(56, 46); c.closePath(); c.fill();
    c.fillStyle = "rgba(255,255,255,.15)"; c.fillRect(28, 20, 4, 24);
    c.fillStyle = "#9ca3af"; c.font = "bold 7px monospace"; c.textAlign = "center"; c.fillText("PNP", 40, 36);
  },
  web(c) {
    c.strokeStyle = "#60a5fa"; c.lineWidth = 2;
    circ(c, 40, 34, 22); c.stroke(); ell(c, 40, 34, 9, 22); c.stroke(); line(c, [[18, 34], [62, 34]]);
    line(c, [[21, 24], [59, 24]]); line(c, [[21, 44], [59, 44]]);
    c.fillStyle = "#dbeafe"; c.font = "bold 11px monospace"; c.textAlign = "center"; c.fillText("www", 40, 72);
  },
  phone(c) {
    rr(c, 24, 6, 32, 66, 7); c.fillStyle = "#111827"; c.fill(); c.strokeStyle = "#9ca3af"; c.lineWidth = 1.5; c.stroke();
    rr(c, 27, 14, 26, 48, 2); c.fillStyle = linear(c, 0, 14, 0, 62, [[0, "#1d4ed8"], [1, "#7c3aed"]]); c.fill();
    const icons = ["#f87171", "#fbbf24", "#34d399", "#60a5fa", "#f472b6", "#a78bfa", "#fff", "#facc15"];
    icons.forEach((col, i) => { c.fillStyle = col; rr(c, 30 + (i % 3) * 7.5, 18 + Math.floor(i / 3) * 8, 5, 5, 1.5); c.fill(); });
    c.strokeStyle = "#6b7280"; circ(c, 40, 66, 3); c.stroke();
  },
  torch(c) {
    c.fillStyle = radial(c, 40, 22, 1, 18, [[0, "#fff7cc"], [0.4, "#fbbf24"], [1, "rgba(239,68,68,0)"]]); c.fillRect(20, 2, 40, 40);
    c.fillStyle = "#f97316"; c.beginPath(); c.moveTo(40, 6); c.quadraticCurveTo(52, 20, 46, 28); c.lineTo(34, 28); c.quadraticCurveTo(28, 20, 40, 6); c.fill();
    c.fillStyle = "#fde68a"; c.beginPath(); c.moveTo(40, 14); c.quadraticCurveTo(46, 22, 43, 28); c.lineTo(37, 28); c.quadraticCurveTo(34, 22, 40, 14); c.fill();
    c.fillStyle = GOLD(c, 32, 48); poly(c, [[32, 28], [48, 28], [43, 74], [37, 74]]); c.fill();
    c.strokeStyle = "rgba(120,80,0,.6)"; c.lineWidth = 1; [38, 48, 58].forEach((y) => line(c, [[34, y], [46, y]]));
  },
  stopwatch(c) {
    c.fillStyle = METAL(c, 34, 46); rr(c, 35, 4, 10, 8, 2); c.fill();
    circ(c, 40, 44, 28); c.fillStyle = METAL(c, 12, 68); c.fill();
    circ(c, 40, 44, 23); c.fillStyle = "#f8fafc"; c.fill();
    c.strokeStyle = "#111"; c.lineWidth = 1; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; line(c, [[40 + Math.cos(a) * 19, 44 + Math.sin(a) * 19], [40 + Math.cos(a) * 22, 44 + Math.sin(a) * 22]]); }
    c.fillStyle = "#111"; c.font = "bold 11px monospace"; c.textAlign = "center"; c.fillText("9.58", 40, 56);
    c.strokeStyle = "#dc2626"; c.lineWidth = 2; line(c, [[40, 44], [52, 30]]);
  },
  var(c) {
    rr(c, 8, 10, 64, 44, 3); c.fillStyle = "#111827"; c.fill(); c.strokeStyle = "#6b7280"; c.lineWidth = 2; c.stroke();
    c.fillStyle = "#15803d"; c.fillRect(12, 14, 56, 36);
    c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 1; c.strokeRect(12.5, 14.5, 55, 35); line(c, [[40, 14], [40, 50]]); circ(c, 40, 32, 7); c.stroke();
    c.fillStyle = "#fff"; circ(c, 52, 26, 3); c.fill();
    c.fillStyle = "#fbbf24"; c.font = "bold 11px system-ui"; c.textAlign = "center"; c.fillText("VAR", 40, 70);
    c.fillStyle = "#374151"; c.fillRect(36, 54, 8, 6);
  },
};

