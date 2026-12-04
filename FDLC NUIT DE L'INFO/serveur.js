// Serveur MUSEUM 2046 : sert ce dossier et expose une petite route IA.
// Lancer :  node serveur.js        (port 8046 par défaut)
//           PORT=3000 node serveur.js
// Pour l'IA : définir la variable ANTHROPIC_API_KEY avant de lancer le serveur.
// Sans clé, le jeu fonctionne normalement : seuls les textes d'origine sont affichés.
// Il affiche aussi l'adresse réseau pour qu'un collègue sur le même wifi
// puisse ouvrir le jeu depuis son ordinateur.

const http = require("http");
const fs = require("fs");
const path = require("path");
const os = require("os");
const crypto = require("crypto");

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 8046;
const PAGE = "/museum-prototype.html";

// ----- Configuration IA -----
const CLE_API = process.env.ANTHROPIC_API_KEY || "";
const MODELE = "claude-haiku-5-5";
const MAX_TEXTE = 1500;          // caractères acceptés en entrée
const MAX_CORPS = 8 * 1024;      // taille maximale de la requête
const LIMITE_PAR_MINUTE = 20;    // requêtes IA par adresse et par minute
const cache = new Map();         // réponses déjà obtenues (économise les appels)
const compteurs = new Map();     // requêtes récentes par adresse

const SYSTEME = [
  "Tu réécris un texte d'une fiche produit Décathlon pour un visiteur d'un musée de 2046.",
  "Règles strictes :",
  "- N'ajoute AUCUNE information absente du texte d'origine.",
  "- Garde tous les chiffres, unités, dimensions, noms de produits et références exactement tels quels.",
  "- Ne fais aucune promesse, aucun conseil médical ou de sécurité qui ne figure pas dans le texte.",
  "- Pour un débutant : phrases courtes, mots simples ; explique chaque terme technique en une courte incise.",
  "- Pour un profil intermédiaire : texte clair et structuré, complet ; garde les termes techniques en les définissant brièvement.",
  "- Pour un expert : texte précis, vocabulaire technique conservé tel quel, sans vulgarisation.",
  "- Réponds uniquement par le texte réécrit, en français, sans titre ni commentaire.",
].join("\n");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
};

function envoyerJson(res, code, objet) {
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(objet));
}

function lireCorps(req) {
  return new Promise((resolve, reject) => {
    let taille = 0, morceaux = [];
    req.on("data", (m) => {
      taille += m.length;
      if (taille > MAX_CORPS) { reject(new Error("trop_long")); req.destroy(); return; }
      morceaux.push(m);
    });
    req.on("end", () => resolve(Buffer.concat(morceaux).toString("utf8")));
    req.on("error", reject);
  });
}

function limiteAtteinte(ip) {
  const maintenant = Date.now();
  const liste = (compteurs.get(ip) || []).filter((t) => maintenant - t < 60000);
  liste.push(maintenant);
  compteurs.set(ip, liste);
  return liste.length > LIMITE_PAR_MINUTE;
}

// Appel à l'API Claude : le texte est simplement réécrit, rien d'autre
async function reformuler(texte, profil, contexte) {
  const cle = crypto.createHash("sha256").update(profil + "|" + texte).digest("hex");
  if (cache.has(cle)) return cache.get(cle);

  const reponse = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": CLE_API, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model: MODELE,
      max_tokens: 500,
      system: SYSTEME,
      messages: [{
        role: "user",
        content: "Profil du lecteur : " + profil + (contexte ? "\nContexte : " + contexte : "") + "\n\nTexte d'origine :\n" + texte,
      }],
    }),
    signal: AbortSignal.timeout(25000),
  });
  if (!reponse.ok) {
    // Raison lisible renvoyée à la fiche (sans jamais renvoyer la clé)
    let message = "";
    try { message = String((await reponse.json()).error?.message || ""); } catch { /* corps non JSON */ }
    const erreur = new Error("api_" + reponse.status + " " + message);
    erreur.statut = reponse.status;
    erreur.raison = reponse.status === 401 ? "clé API invalide ou révoquée"
      : reponse.status === 429 ? "trop de requêtes pour l'instant"
      : /credit|balance|billing/i.test(message) ? "crédit insuffisant sur le compte API"
      : "erreur de l'API (code " + reponse.status + ")";
    throw erreur;
  }
  const donnees = await reponse.json();
  const sortie = (donnees.content || []).filter((b) => b.type === "text").map((b) => b.text).join("").trim();
  if (!sortie) throw new Error("vide");
  if (cache.size > 300) cache.clear();
  cache.set(cle, sortie);
  return sortie;
}

async function routeApi(req, res, url) {
  if (url === "/api/statut" && req.method === "GET") {
    return envoyerJson(res, 200, { ia: !!CLE_API, modele: MODELE });
  }
  if (url === "/api/reformuler" && req.method === "POST") {
    if (!CLE_API) return envoyerJson(res, 503, { erreur: "ia_indisponible" });
    const ip = req.socket.remoteAddress || "inconnu";
    if (limiteAtteinte(ip)) return envoyerJson(res, 429, { erreur: "trop_de_requetes" });
    let donnees;
    try { donnees = JSON.parse(await lireCorps(req)); }
    catch { return envoyerJson(res, 400, { erreur: "requete_invalide" }); }
    const texte = typeof donnees.texte === "string" ? donnees.texte.trim() : "";
    const profil = ["debutant", "intermediaire", "expert"].includes(donnees.profil) ? donnees.profil : "debutant";
    const contexte = typeof donnees.contexte === "string" ? donnees.contexte.slice(0, 200) : "";
    if (!texte || texte.length > MAX_TEXTE) return envoyerJson(res, 400, { erreur: "texte_invalide" });
    try {
      const sortie = await reformuler(texte, profil, contexte);
      return envoyerJson(res, 200, { texte: sortie });
    } catch (e) {
      console.error(new Date().toLocaleTimeString("fr-FR"), "IA :", e.message);
      const raison = e.raison || (e.name === "TimeoutError" ? "délai dépassé" : "serveur IA injoignable");
      return envoyerJson(res, 502, { erreur: "ia_erreur", raison });
    }
  }
  return envoyerJson(res, 404, { erreur: "introuvable" });
}

const server = http.createServer((req, res) => {
  let url;
  try { url = decodeURIComponent(new URL(req.url, "http://x").pathname); }
  catch { res.writeHead(400); return res.end("Requête invalide"); }
  if (url.startsWith("/api/")) {
    console.log(new Date().toLocaleTimeString("fr-FR"), req.method, url);
    return routeApi(req, res, url).catch(() => { if (!res.headersSent) envoyerJson(res, 500, { erreur: "serveur" }); });
  }
  if (url === "/") { res.writeHead(302, { Location: PAGE }); return res.end(); }

  // Empêche de sortir du dossier (ex. /../../etc/passwd)
  const file = path.normalize(path.join(ROOT, url));
  if (!file.startsWith(ROOT + path.sep)) { res.writeHead(403); return res.end("Interdit"); }

  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Fichier introuvable : " + url);
    }
    res.writeHead(200, {
      "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-store",   // chaque rechargement prend la dernière version du code
    });
    res.end(data);
  });
  console.log(new Date().toLocaleTimeString("fr-FR"), req.method, url);
});

server.on("error", (e) => {
  if (e.code === "EADDRINUSE") console.error(`Le port ${PORT} est déjà pris. Essayez : PORT=8047 node serveur.js`);
  else console.error(e);
  process.exit(1);
});

server.listen(PORT, "0.0.0.0", () => {
  const lan = Object.values(os.networkInterfaces()).flat()
    .filter((i) => i && i.family === "IPv4" && !i.internal).map((i) => i.address);
  console.log("\n  MUSEUM 2046 - serveur lancé\n");
  console.log(`  Sur cet ordinateur :  http://localhost:${PORT}${PAGE}`);
  lan.forEach((ip) => console.log(`  Sur le même réseau :  http://${ip}:${PORT}${PAGE}`));
  console.log(CLE_API ? "\n  IA : activée (" + MODELE + ")" : "\n  IA : désactivée (ANTHROPIC_API_KEY absente)");
  console.log("\n  Ctrl + C pour arrêter.\n");
});
