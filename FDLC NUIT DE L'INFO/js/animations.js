/* ==========================================================
   ANIMATIONS DES TESTS : chaque invention a son dessin animé.
   Le dessin reçoit le temps (en secondes) et les valeurs des
   curseurs, et réagit en direct quand on les bouge.
   Ce sont des illustrations de la fiction, pas des simulations.
   ========================================================== */
const ANIM_W = 520, ANIM_H = 230;

function animFond(c, W, H, haut, bas) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, haut); g.addColorStop(1, bas);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
function animTxt(c, texte, x, y, px = 13, col = "#e5e7eb", align = "center") {
  c.font = `600 ${px}px system-ui, sans-serif`; c.fillStyle = col;
  c.textAlign = align; c.textBaseline = "middle"; c.fillText(texte, x, y);
}
function animBarre(c, x, y, w, h, k, col) {
  c.fillStyle = "rgba(255,255,255,.15)"; c.fillRect(x, y, w, h);
  c.fillStyle = col; c.fillRect(x, y, w * Math.max(0, Math.min(1, k)), h);
}
const animCl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
// Petit personnage en bâtonnets, pieds posés en (x, y)
function animFigure(c, x, y, phase, col, saut = 0) {
  const bas = y - saut, jambe = Math.sin(phase) * 9;
  c.strokeStyle = col; c.lineWidth = 3; c.lineCap = "round";
  c.beginPath(); c.moveTo(x, bas - 26); c.lineTo(x, bas - 10); c.stroke();          // buste
  c.beginPath(); c.moveTo(x, bas - 22); c.lineTo(x + 8 - jambe * 0.3, bas - 12); c.moveTo(x, bas - 22); c.lineTo(x - 8 + jambe * 0.3, bas - 14); c.stroke();
  c.beginPath(); c.moveTo(x, bas - 10); c.lineTo(x + jambe, bas); c.moveTo(x, bas - 10); c.lineTo(x - jambe, bas); c.stroke();
  c.beginPath(); c.arc(x, bas - 34, 6, 0, Math.PI * 2); c.fillStyle = col; c.fill();
}
// Arbre récursif : une branche se divise, la croissance s'arrête à la profondeur k
function animBranches(c, x, y, long, angle, profondeur, croissance, couleur) {
  if (profondeur <= 0 || long < 2) return;
  const x2 = x + Math.sin(angle) * long, y2 = y - Math.cos(angle) * long;
  c.strokeStyle = couleur; c.lineWidth = Math.max(1, profondeur * 0.9);
  c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke();
  const f = croissance;
  animBranches(c, x2, y2, long * 0.72 * f, angle - 0.45, profondeur - 1, f, couleur);
  animBranches(c, x2, y2, long * 0.72 * f, angle + 0.45, profondeur - 1, f, couleur);
}

const ANIMS = {};

// Dôme : moins de gravité, plus de bonds (et le bond dure plus longtemps)
ANIMS.dome = (c, W, H, t, v) => {
  animFond(c, W, H, "#0b1630", "#1e2f5a");
  const gE = 1 - 0.9 * v.g / 100, sol = H - 36, haut = 26;
  c.strokeStyle = "rgba(160,220,255,.6)"; c.lineWidth = 2;
  c.beginPath(); c.ellipse(W / 2, sol, W * 0.42, sol - haut, 0, Math.PI, 0); c.stroke();
  c.beginPath(); c.moveTo(W * 0.08, sol); c.lineTo(W * 0.92, sol); c.stroke();
  const T = 1.2 * Math.sqrt(gE) + 0.5, H0 = Math.min(0.92, 0.25 / gE);
  const pos = (tt) => {
    const s = (tt % T) / T;
    return { x: W * 0.12 + W * 0.76 * ((tt / (T * 1.6)) % 1), y: sol - 12 - 4 * H0 * s * (1 - s) * (sol - haut - 20) };
  };
  const n = 2 + Math.round(v.p / 20);
  for (let i = n; i >= 1; i--) {
    const p = pos(t - i * 0.06);
    c.globalAlpha = 0.15 + 0.1 * (n - i); c.fillStyle = "#fbbf24";
    c.beginPath(); c.arc(p.x, p.y, 8, 0, Math.PI * 2); c.fill();
  }
  c.globalAlpha = 1;
  const p = pos(t); c.fillStyle = "#fbbf24"; c.beginPath(); c.arc(p.x, p.y, 9, 0, Math.PI * 2); c.fill();
  animTxt(c, "Gravité : " + Math.round(gE * 100) + " % de celle de la Terre", W / 2, 14);
};

// Exosquelette : le saut au-dessus de la haie dépend de l'assistance
ANIMS.exo = (c, W, H, t, v) => {
  animFond(c, W, H, "#1f1b3a", "#0f2a24");
  const sol = H - 46;
  c.fillStyle = "#7c3a2a"; c.fillRect(0, sol, W, H - sol);
  const saut = 0.4 + v.a / 100 * 1.2 + v.r / 100 * 0.4;      // mètres
  const haie = 1.0, m = 80;                                   // 1 m = 80 px
  const T = 2.6 - v.r / 100 * 0.6, s = (t % T) / T;
  const x = W * 0.08 + s * W * 0.84, xHaie = W * 0.5;
  c.fillStyle = "#e5e7eb"; c.fillRect(xHaie - 2, sol - haie * m, 4, haie * m);
  c.fillRect(xHaie - 26, sol - haie * m, 52, 4);
  const f = animCl((s - 0.46) / 0.1), enSaut = s >= 0.46 && s <= 0.56;
  const h = enSaut ? 4 * f * (1 - f) * saut * m : 0;
  animFigure(c, x, sol, t * 12, "#fbbf24", h);
  const franchit = saut >= haie;
  animTxt(c, "Hauteur atteinte : " + saut.toFixed(2).replace(".", ",") + " m (haie : 1,00 m)", W / 2, 16);
  animBarre(c, W * 0.2, 36, W * 0.6, 8, saut / 2.2, franchit ? "#4ade80" : "#f87171");
  animTxt(c, franchit ? "Haie franchie" : "Haie touchée", W / 2, 58, 12, franchit ? "#4ade80" : "#f87171");
};

// Vague : la hauteur et la creuse changent la forme de la vague qui se déroule
ANIMS.vague = (c, W, H, t, v) => {
  animFond(c, W, H, "#0a3d62", "#06253d");
  const base = H - 30, A = v.h * 18, pente = 1 + v.c / 50, k = 2 * Math.PI / (W * 0.7), w = 1.4;
  const y = (x) => base - A * Math.pow(0.5 + 0.5 * Math.sin(k * x - w * t), pente);
  c.beginPath(); c.moveTo(0, H);
  for (let x = 0; x <= W; x += 4) c.lineTo(x, y(x));
  c.lineTo(W, H); c.closePath(); c.fillStyle = "rgba(56,189,248,.55)"; c.fill();
  c.strokeStyle = "#e0f2fe"; c.lineWidth = 2; c.beginPath();
  for (let x = 0; x <= W; x += 4) (x === 0 ? c.moveTo(x, y(x)) : c.lineTo(x, y(x)));
  c.stroke();
  const xs = W * 0.5, ys = y(xs) - 10;
  c.fillStyle = "#fbbf24"; c.beginPath(); c.arc(xs, ys, 6, 0, Math.PI * 2); c.fill();
  animTxt(c, "Hauteur : " + v.h + " m · creuse : " + v.c + " %", W / 2, 14);
};

// Cryogénisation : la couleur du liquide et le givre suivent la température
ANIMS.cryo = (c, W, H, t, v) => {
  animFond(c, W, H, "#0c1420", "#162438");
  const k = animCl((v.t + 196) / 96), chaud = 1 - k;
  const x0 = W / 2 - 40, y0 = 30, w = 80, h = 170;
  const liquide = k < 0.5 ? "#7dd3fc" : (k < 0.8 ? "#a3c4d9" : "#b45309");
  c.fillStyle = "rgba(255,255,255,.08)"; c.fillRect(x0, y0, w, h);
  c.fillStyle = liquide; c.fillRect(x0 + 6, y0 + 30 + 10 * Math.sin(t * 2), w - 12, h - 36);
  c.strokeStyle = "#cbd5e1"; c.lineWidth = 2; c.strokeRect(x0, y0, w, h);
  for (let i = 0; i < 4; i++) {
    const bx = x0 + 20 + ((i * 53 + t * 20) % (w - 30)), by = y0 + h - 20 - ((t * 30 + i * 40) % (h - 50));
    c.fillStyle = "rgba(255,255,255,.5)"; c.beginPath(); c.arc(bx, by, 3, 0, Math.PI * 2); c.fill();
  }
  if (chaud < 0.6) {                                           // givre : plus il fait froid, plus il y en a
    c.fillStyle = `rgba(226,242,255,${0.2 + (1 - chaud) * 0.6})`;
    for (let i = 0; i < 16; i++) { const fx = x0 + 6 + ((i * 37) % (w - 12)), fy = y0 + 4 + ((i * 53) % 40); c.beginPath(); c.arc(fx, fy, 2.5, 0, Math.PI * 2); c.fill(); }
  }
  animTxt(c, v.t + " °C", W / 2, H - 52, 15);
  animTxt(c, "Réparation possible dans " + v.d + " ans", W / 2, H - 30, 12, "#cbd5e1");
  animBarre(c, W * 0.2, H - 14, W * 0.6, 6, chaud, "#f87171");
};

// Microrobots : ils rejoignent la zone à soigner, et se dissolvent après la durée choisie
ANIMS.micro = (c, W, H, t, v) => {
  animFond(c, W, H, "#2a0c1e", "#14060f");
  const cx = W / 2, cy = H / 2 + 6, bon = v.n >= 20 && v.v >= 3;
  c.fillStyle = bon ? "rgba(74,222,128,.35)" : "rgba(248,113,113,.3)";
  c.beginPath(); c.arc(cx, cy, 48, 0, Math.PI * 2); c.fill();
  c.fillStyle = bon ? "#4ade80" : "#f87171"; c.beginPath(); c.arc(cx, cy, 14, 0, Math.PI * 2); c.fill();
  const N = Math.min(60, v.n), fin = 0.2 + 0.08 * v.v;
  for (let i = 0; i < N; i++) {
    const p = (t * 0.2 + i / N) % 1, a = i * 2.39;
    if (p > fin) continue;
    const R = 210 * (1 - p / fin * 0.85);
    c.fillStyle = "#fde68a";
    c.beginPath(); c.arc(cx + Math.cos(a) * R, cy + Math.sin(a) * R * 0.6, 3, 0, Math.PI * 2); c.fill();
  }
  animTxt(c, v.n + " microrobots · dégradation après " + v.v + " jour" + (v.v > 1 ? "s" : ""), W / 2, 16);
  animTxt(c, bon ? "Soin complet" : "Soin incomplet", W / 2, H - 16, 12, bon ? "#4ade80" : "#f87171");
};

// Culture de tissus : des amas grandissent en quelques semaines
ANIMS.culture = (c, W, H, t, v) => {
  animFond(c, W, H, "#0d1b2a", "#1b2b3e");
  const cx = W / 2, cy = H / 2 + 6;
  c.strokeStyle = "rgba(226,232,240,.5)"; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, 92, 0, Math.PI * 2); c.stroke();
  const pret = v.s >= 3 && v.s <= 8 && v.c >= 50;
  const age = animCl((t * 0.5) / 6);
  const amas = Math.max(1, Math.round(v.c / 10));
  for (let i = 0; i < amas; i++) {
    const a = i * 2.4, d = 22 + (i * 37 % 50);
    const r = (4 + v.s * 2.2) * age;
    c.fillStyle = pret ? "#86efac" : "#f9a8d4";
    c.beginPath(); c.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, r, 0, Math.PI * 2); c.fill();
  }
  if (pret) { c.strokeStyle = "#4ade80"; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, 98, 0, Math.PI * 2); c.stroke(); }
  animTxt(c, amas + " amas cellulaires · " + v.s + " semaine" + (v.s > 1 ? "s" : "") + " de culture", W / 2, 16);
  animTxt(c, pret ? "Prêt à être greffé" : "Pas encore prêt", W / 2, H - 16, 12, pret ? "#4ade80" : "#cbd5e1");
};

// Façade à micro-algues : les panneaux se couvrent de vert, des particules de CO2 montent
ANIMS.facade = (c, W, H, t, v) => {
  animFond(c, W, H, "#15202b", "#0b1219");
  const cols = 8, lignes = 5, fx = W * 0.28, fy = 30, cw = W * 0.44 / cols, ch = (H - 60) / lignes;
  const cible = v.s / 100, dens = v.d / 10;
  for (let j = 0; j < lignes; j++) for (let i = 0; i < cols; i++) {
    const seuil = (lignes - j) / lignes * 0.6 + (i % 3) * 0.05;
    const couv = animCl((cible - seuil) * 3) * (0.4 + 0.6 * dens);
    c.fillStyle = `rgb(${Math.round(40 - 20 * couv)},${Math.round(50 + 120 * couv)},${Math.round(60 + 40 * couv)})`;
    c.fillRect(fx + i * cw + 1, fy + j * ch + 1, cw - 2, ch - 2);
  }
  for (let i = 0; i < 8; i++) {
    const p = (t * 0.25 + i / 8) % 1;
    c.fillStyle = "rgba(248,113,113,.8)";
    c.beginPath(); c.arc(W * 0.12 + i * 10, H - 30 - p * (H - 60), 2.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = "rgba(186,230,253,.9)";
    c.beginPath(); c.arc(W * 0.8 - i * 10, H - 30 - ((p + 0.5) % 1) * (H - 60), 2.5, 0, Math.PI * 2); c.fill();
  }
  animTxt(c, "CO₂ capturé (rouge) · air frais rejeté (bleu)", W / 2, 14, 12);
  animTxt(c, "Surface couverte : " + v.s + " %", W / 2, H - 14, 12, "#cbd5e1");
};

// Récif : des coraux se ramifient ; l'eau trop chaude les blanchit
ANIMS.recif = (c, W, H, t, v) => {
  animFond(c, W, H, "#0a3a5c", "#06283f");
  const croiss = animCl(t / 6) * (0.35 + v.s / 100 * 0.65);
  const chaude = v.t > 29, couleur = chaude ? "#e2e8f0" : (v.t < 26 ? "#fb7185" : "#fdba74");
  const base = H - 20;
  [W * 0.25, W * 0.5, W * 0.75].forEach((x, i) => animBranches(c, x, base, 60 + i * 10, (i - 1) * 0.12, 6, croiss, couleur));
  if (!chaude && v.s >= 60) {
    for (let i = 0; i < 4; i++) {
      const p = (t * 0.1 + i / 4) % 1;
      c.fillStyle = "#facc15"; c.beginPath(); c.ellipse(W * 0.15 + p * W * 0.7, 50 + i * 22, 6, 3, 0, 0, Math.PI * 2); c.fill();
    }
  }
  animTxt(c, "Eau à " + v.t + " °C · structures : " + v.s + " %", W / 2, 14);
  animTxt(c, chaude && v.s < 60 ? "Les coraux blanchissent" : "Récif en formation", W / 2, H - 14, 12, chaude ? "#fca5a5" : "#bae6fd");
};

// Mur vert : des arbres poussent, plus vite quand l'eau est retenue
ANIMS.mur = (c, W, H, t, v) => {
  animFond(c, W, H, "#7c5a2e", "#b98b4d");
  const sol = H - 40;
  c.fillStyle = "#c9a36a"; c.fillRect(0, sol, W, H - sol);
  const n = Math.max(1, Math.min(18, Math.round(v.s / 25)));
  const croiss = animCl((t % 10) / 6) * (0.4 + v.r / 100 * 0.6);
  const vert = v.r > 40 ? "#16a34a" : "#84a14a";
  for (let i = 0; i < n; i++) {
    const x = W * 0.05 + (i + 0.5) * (W * 0.9 / n), h = (40 + (i % 4) * 14) * croiss, bal = Math.sin(t * 1.4 + i) * 2;
    c.fillStyle = "#6b4423"; c.fillRect(x - 2, sol - h, 4, h);
    c.fillStyle = vert; c.beginPath(); c.arc(x + bal, sol - h, 6 + h * 0.35 * croiss, 0, Math.PI * 2); c.fill();
  }
  animTxt(c, n + " arbres · surface : " + v.s + " km²", W / 2, 16);
  animTxt(c, "Retenues d'eau : " + v.r + " %", W / 2, H - 16, 12, "#fef3c7");
};

// Sélène-Sud : des équipages travaillent sous le dôme ; l'eau de la glace arrose les cultures
ANIMS.selene = (c, W, H, t, v) => {
  animFond(c, W, H, "#0a0f1c", "#1d2433");
  const sol = H - 40;
  c.fillStyle = "#4b5563"; c.fillRect(0, sol, W, H - sol);
  c.strokeStyle = "rgba(186,230,253,.7)"; c.lineWidth = 2;
  c.beginPath(); c.ellipse(W / 2, sol, W * 0.4, sol - 40, 0, Math.PI, 0); c.stroke();
  c.fillStyle = "rgba(134,239,172,.9)";
  for (let i = 0; i < 6; i++) c.fillRect(W * 0.3 + i * 22, sol - 8, 14, 8);
  const n = Math.max(1, Math.min(12, Math.round(v.e / 16)));
  for (let i = 0; i < n; i++) {
    const x = W * 0.12 + ((i * 61 + t * 18) % (W * 0.76));
    animFigure(c, x, sol, t * 5 + i, "#e5e7eb");
  }
  for (let i = 0; i < 5; i++) {
    const p = (t * 0.5 + i / 5) % 1;
    if (i / 5 < v.g / 100) { c.fillStyle = "#7dd3fc"; c.beginPath(); c.arc(W * 0.5, 40 + p * (sol - 60), 2.5, 0, Math.PI * 2); c.fill(); }
  }
  animTxt(c, n + " équipiers visibles · eau produite : " + v.g + " %", W / 2, 16);
  animTxt(c, "Dôme et cultures au pôle Sud lunaire", W / 2, H - 14, 12, "#cbd5e1");
};

// Serre martienne : la tige pousse, les feuilles apparaissent ; la lumière et l'eau décident
ANIMS.serre = (c, W, H, t, v) => {
  animFond(c, W, H, "#4a1d12", "#2a0f08");
  const sol = H - 46, cx = W / 2;
  c.fillStyle = "#7c2d12"; c.beginPath(); c.moveTo(cx - 36, sol); c.lineTo(cx + 36, sol); c.lineTo(cx + 28, sol + 30); c.lineTo(cx - 28, sol + 30); c.closePath(); c.fill();
  const lumiere = animCl((v.l - 4) / 14), eau = v.a >= 8;
  const cycle = t % 12, croiss = animCl(cycle / 7) * (0.25 + 0.75 * lumiere);
  const hauteur = (40 + 130 * lumiere) * croiss;
  const sway = Math.sin(t * 1.2) * 3 * croiss;
  c.strokeStyle = eau ? "#4ade80" : "#a3a04a"; c.lineWidth = 4; c.beginPath();
  c.moveTo(cx, sol); c.quadraticCurveTo(cx + sway * 0.5, sol - hauteur * 0.6, cx + sway, sol - hauteur); c.stroke();
  const feuilles = 4;
  for (let i = 1; i <= feuilles; i++) {
    const f = animCl(croiss * 1.2 - i * 0.15), y = sol - hauteur * (i / (feuilles + 1)) * 0.9;
    const dir = i % 2 ? 1 : -1, pli = eau ? -0.5 : 0.7;
    c.fillStyle = eau ? "#22c55e" : "#84a14a";
    c.beginPath(); c.ellipse(cx + dir * 14 * f, y + pli * 10 * f, 16 * f, 7 * f, dir * (eau ? -0.4 : 0.6), 0, Math.PI * 2); c.fill();
  }
  if (eau && lumiere > 0.6 && croiss > 0.95) {
    c.fillStyle = "#ef4444"; c.beginPath(); c.arc(cx + sway, sol - hauteur - 6, 8, 0, Math.PI * 2); c.fill();
  }
  animTxt(c, "Lumière : " + v.l + " h/jour · arrosage : " + v.a + " L/semaine", W / 2, 16);
  animTxt(c, eau && lumiere > 0.3 ? "La tige pousse" : (eau ? "Pas assez de lumière" : "Sol trop sec"), W / 2, H - 14, 12, eau && lumiere > 0.3 ? "#4ade80" : "#fca5a5");
};

// Ascenseur spatial : la nacelle monte le câble ; un câble trop faible casse
ANIMS.ascenseur = (c, W, H, t, v) => {
  animFond(c, W, H, "#050816", "#0f1a33");
  const sol = H - 26, haut = 34, cx = W / 2;
  c.fillStyle = "#1e3a5f"; c.beginPath(); c.arc(cx, sol + 260, 300, Math.PI * 1.32, Math.PI * 1.68); c.fill();
  c.strokeStyle = "rgba(147,197,253,.6)"; c.setLineDash([6, 6]); c.beginPath(); c.ellipse(cx, haut, 120, 10, 0, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
  const solide = v.c >= 40;
  c.strokeStyle = solide ? "#cbd5e1" : "#fca5a5"; c.lineWidth = 1 + v.c / 25;
  c.beginPath(); c.moveTo(cx, sol); c.lineTo(cx, haut); c.stroke();
  const T = 6 * 200 / v.v, p = (t % T) / T;
  const y = solide ? sol - p * (sol - haut) : sol - Math.min(p, 0.45) * (sol - haut);
  c.fillStyle = "#fbbf24"; c.fillRect(cx - 9, y - 6, 18, 12);
  if (!solide) { c.strokeStyle = "#ef4444"; c.beginPath(); c.moveTo(cx - 14, haut + 60); c.lineTo(cx + 6, haut + 80); c.lineTo(cx - 4, haut + 100); c.stroke(); }
  animTxt(c, "Vitesse de la nacelle : " + v.v + " km/h · câble : " + v.c + " t", W / 2, 14);
  animTxt(c, solide ? "Traversée calme vers l'orbite" : "Le câble casse sous son propre poids", W / 2, H - 10, 12, solide ? "#bae6fd" : "#fca5a5");
};

// Dessin de l'animation d'un test (ou null si l'objet n'en a pas)
function dessinAnim(nom) { return ANIMS[nom] || null; }
