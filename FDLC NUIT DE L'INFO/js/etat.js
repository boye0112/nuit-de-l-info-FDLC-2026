/* ==========================================================
   ÉTAT : repart de zéro à chaque lancement du site
   (rien n'est gardé d'une visite à l'autre)
   ========================================================== */
try { localStorage.removeItem(SAVE_KEY); } catch {}   // efface une ancienne sauvegarde
const STATE = { tokens: 0, cards: [], rooms: [], seen: [] };

function save() {
  refreshHud();
}

function discoverCard(id) {
  if (STATE.cards.includes(id)) return;
  STATE.cards.push(id);
  STATE.tokens += REWARD_CARD;
  save();
}

function discoverRoom(id) {
  if (STATE.rooms.includes(id)) return;
  STATE.rooms.push(id);
  STATE.tokens += REWARD_ROOM;
  save();
}

// Objet examiné dans une vitrine (sert seulement à afficher une coche)
function markSeen(key) {
  if (STATE.seen.includes(key)) return false;
  STATE.seen.push(key);
  save();
  return true;
}

// Salles visitées parmi celles ouvertes (une ancienne sauvegarde peut contenir d'autres salles)
const visitedCount = () => STATE.rooms.filter((id) => ACTIVE_ROOMS.includes(id)).length;

function hallUnlocked() {
  return visitedCount() / THEMES.length >= UNLOCK_RATIO;
}
const ROOMS_TO_UNLOCK = Math.ceil(THEMES.length * UNLOCK_RATIO);

/* ==========================================================
   HUD, messages et annonces (HTML par-dessus le jeu)
   ========================================================== */
const $ = (id) => document.getElementById(id);
let lastTokens = null;

function refreshHud() {
  $("tokens").textContent = STATE.tokens;
  if (lastTokens !== null && STATE.tokens > lastTokens) {
    const pill = $("tokensPill");
    pill.classList.remove("bump"); void pill.offsetWidth; pill.classList.add("bump");
    const gain = document.createElement("span");
    gain.className = "gain"; gain.textContent = `+${STATE.tokens - lastTokens}`;
    pill.appendChild(gain); setTimeout(() => gain.remove(), 1200);
  }
  lastTokens = STATE.tokens;
  // Pastilles des cartes d'accès (allumées quand la carte est obtenue)
  const host = $("hudCards");
  if (host) {
    host.innerHTML = "";
    THEMES.forEach((th) => {
      const pip = document.createElement("span"), owned = STATE.cards.includes(th.id);
      pip.className = "hud-card-pip" + (owned ? " owned" : "");
      pip.style.setProperty("--pip-color", th.cssColor);
      pip.textContent = th.badge;
      pip.title = (owned ? "Carte obtenue : " : "Carte manquante : ") + th.name;
      host.appendChild(pip);
    });
  }
  const n = visitedCount();
  $("progText").textContent = `${n} / ${THEMES.length}`;
  $("barFill").style.width = `${(n / THEMES.length) * 100}%`;
}

let toastTimer;
function say(text, ms = 2800) {
  const el = $("toast");
  el.textContent = text; el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), ms);
}

function announce(text) { $("live").textContent = text; }

