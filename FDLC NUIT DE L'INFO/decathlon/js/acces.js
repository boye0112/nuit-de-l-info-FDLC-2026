/* Accessibilité : réglages mémorisés sur l'appareil, synthèse vocale, annonces pour lecteurs d'écran. */
(function () {
  "use strict";

  const CLE = "decathlon-smart-acces";
  const DEFAUT = { taille: 1, contraste: false, lisible: false, epuree: false, mouvement: "systeme" };
  const reglages = chargerReglages();
  const lecture = { active: false };

  function chargerReglages() {
    try {
      return Object.assign({}, DEFAUT, JSON.parse(localStorage.getItem(CLE) || "{}"));
    } catch {
      return Object.assign({}, DEFAUT);
    }
  }

  function enregistrer() {
    try {
      localStorage.setItem(CLE, JSON.stringify(reglages));
    } catch {
      // stockage refusé par le navigateur : les réglages restent valables pour cette visite
    }
  }

  function appliquer() {
    const html = document.documentElement;
    html.classList.toggle("taille-2", reglages.taille === 2);
    html.classList.toggle("taille-3", reglages.taille === 3);
    html.classList.toggle("contraste", Boolean(reglages.contraste));
    html.classList.toggle("lisible", Boolean(reglages.lisible));
    html.classList.toggle("epuree", Boolean(reglages.epuree));
    html.classList.toggle("mouvement-reduit", reglages.mouvement === "reduit");
  }

  // Un message identique répété doit être relu : on vide la zone, puis on la remplit.
  function annoncer(message) {
    const zone = document.getElementById("annonces");
    if (!zone) return;
    zone.textContent = "";
    window.setTimeout(() => { zone.textContent = message; }, 60);
  }

  function lireTexte(texte, aLaFin) {
    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") return false;
    window.speechSynthesis.cancel();
    const enonce = new SpeechSynthesisUtterance(texte);
    enonce.lang = "fr-FR";
    const termine = () => {
      lecture.active = false;
      if (aLaFin) aLaFin();
    };
    enonce.onend = termine;
    enonce.onerror = termine;
    lecture.active = true;
    window.speechSynthesis.speak(enonce);
    return true;
  }

  function arreterLecture() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    lecture.active = false;
  }

  function synchroniserPanneau(panneau) {
    panneau.querySelectorAll('input[name="taille"]').forEach((champ) => {
      champ.checked = Number(champ.value) === reglages.taille;
    });
    ["contraste", "lisible", "epuree"].forEach((nom) => {
      const champ = panneau.querySelector('input[name="' + nom + '"]');
      if (champ) champ.checked = Boolean(reglages[nom]);
    });
    const mouvement = panneau.querySelector('select[name="mouvement"]');
    if (mouvement) mouvement.value = reglages.mouvement;
  }

  function brancherPanneau() {
    const panneau = document.getElementById("panneau-acces");
    const bouton = document.getElementById("ouvrir-acces");
    if (!panneau || !bouton) return;
    bouton.addEventListener("click", () => {
      synchroniserPanneau(panneau);
      panneau.showModal();
    });
    // Le focus revient au bouton qui a ouvert le panneau.
    panneau.addEventListener("close", () => bouton.focus());
    panneau.addEventListener("change", (e) => {
      const champ = e.target;
      if (champ.name === "taille") reglages.taille = Number(champ.value);
      else if (champ.name === "contraste" || champ.name === "lisible" || champ.name === "epuree") reglages[champ.name] = champ.checked;
      else if (champ.name === "mouvement") reglages.mouvement = champ.value;
      else return;
      appliquer();
      enregistrer();
    });
  }

  appliquer();
  brancherPanneau();

  window.Acces = {
    annoncer,
    lire: lireTexte,
    arreter: arreterLecture,
    enLecture: () => lecture.active
  };
})();
