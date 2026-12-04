/* Point d'entrée : routage par adresse (#/…), fiche produit, niveau de lecture, appel à l'IA, écoute vocale. */
(function () {
  "use strict";
  const L = window.Logique;
  const R = window.Rendu;
  const V = window.Vues;
  const P = window.PRODUITS;
  const app = document.getElementById("app");
  const principal = document.getElementById("principal");
  const SITE = "Description produit caméléon";

  const etat = {
    ia: false,
    statutConnu: false,
    courante: null,
    jeton: 0,
    requete: null,
    moyenne: L.moyenneCatalogue(P)
  };

  const produitConnu = (id) => Object.prototype.hasOwnProperty.call(P, id);
  const mouvementReduit = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.classList.contains("mouvement-reduit");

  function decoder(texte) {
    try {
      return decodeURIComponent(texte);
    } catch {
      return texte;
    }
  }

  // Adresses : #/ (produits), #/conseil, #/produit/<id>?profil=<niveau>.
  // Une ancre vers un bloc (#bloc-…) ne change pas de page.
  function lireRoute() {
    if (location.hash !== "" && !location.hash.startsWith("#/")) return { vue: "accueil" };
    const [chemin, requete = ""] = location.hash.slice(2).split("?");
    const morceaux = chemin.split("/").filter(Boolean).map(decoder);
    const demande = new URLSearchParams(requete).get("profil");
    const profil = L.PROFILS.includes(demande) ? demande : "intermediaire";
    if (morceaux.length === 0) return { vue: "accueil" };
    if (morceaux.length === 1 && morceaux[0] === "conseil") return { vue: "conseil" };
    if (morceaux.length === 2 && morceaux[0] === "produit") return { vue: "produit", id: morceaux[1], profil };
    return { vue: "introuvable" };
  }

  function titrer(route) {
    let titre = SITE + " · Défi Smart Description";
    if (route.vue === "conseil") titre = "Me conseiller · " + SITE;
    if (route.vue === "produit" && produitConnu(route.id)) titre = P[route.id].nom + " · " + SITE;
    if (route.vue === "introuvable") titre = "Page introuvable · " + SITE;
    document.title = titre;
  }

  // Message de statut sous le niveau de lecture. Le bouton « Réessayer » relance l'IA.
  function statut(niveau, message, reessayer) {
    const zone = document.getElementById("statut");
    if (!zone) return;
    zone.dataset.etat = niveau;
    zone.textContent = message;
    if (reessayer) {
      const bouton = document.createElement("button");
      bouton.type = "button";
      bouton.className = "bouton-secondaire";
      bouton.textContent = "Réessayer";
      bouton.addEventListener("click", demanderIA);
      zone.append(" ", bouton);
    }
  }

  // Les blocs marqués d'un niveau (data-profil) n'apparaissent que pour ce niveau.
  function majVisibilite() {
    const profil = etat.courante.profil;
    app.querySelectorAll("[data-profil]").forEach((el) => {
      el.hidden = el.dataset.profil !== profil;
    });
  }

  function majLien() {
    const champ = document.getElementById("lien-version");
    if (champ && etat.courante) {
      champ.value = location.href.split("#")[0] + "#/produit/" + etat.courante.id + "?profil=" + etat.courante.profil;
    }
  }

  function vueProduit(id, profil) {
    if (!produitConnu(id)) return V.introuvable(app, "Ce produit n'existe pas dans le fichier du défi.");
    const produit = P[id];
    const technique = L.gabarit(produit).type === "technique";
    const ctx = {
      id,
      produit,
      profil,
      resume: L.resumePredefini(id, produit, profil),
      source: "predefini",
      moyenne: etat.moyenne
    };
    app.innerHTML = technique ? window.FicheTechnique.rendre(ctx) : window.FicheSimple.rendre(ctx);
    (technique ? window.FicheTechnique : window.FicheSimple).brancher(app, ctx);
    etat.courante = ctx;
    majVisibilite();
    majLien();
    if (etat.statutConnu) iaPourCourante();
    else statut("attente", "Vérification de l'IA…");
  }

  function iaPourCourante() {
    if (!etat.courante) return;
    if (etat.ia) demanderIA();
    else statut("info", "Textes de référence construits à partir du fichier : l'IA n'est pas activée sur ce serveur.");
  }

  // Une seule demande à la fois : une demande plus récente annule la précédente, et une réponse tardive est ignorée.
  function demanderIA() {
    const ctx = etat.courante;
    if (!ctx || !etat.ia) return;
    if (etat.requete) etat.requete.abort();
    const jeton = ++etat.jeton;
    const controleur = new AbortController();
    etat.requete = controleur;
    const delai = window.setTimeout(() => controleur.abort(), 30000);
    statut("attente", "Reformulation par l'IA en cours…");
    fetch("/api/reformuler", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ produit: ctx.id, profil: ctx.profil }),
      signal: controleur.signal
    })
      .then(async (reponse) => {
        const corps = await reponse.json().catch(() => ({}));
        if (!reponse.ok) throw new Error(corps.raison || "erreur " + reponse.status);
        return corps;
      })
      .then((corps) => {
        if (jeton !== etat.jeton) return;
        ctx.resume = corps.resume;
        ctx.source = "ia";
        const ancien = document.getElementById("resume");
        if (ancien) ancien.outerHTML = R.resume(corps.resume, "ia");
        statut("ia", "Texte reformulé par l'IA et vérifié : chaque chiffre figure dans la fiche.");
      })
      .catch((erreur) => {
        if (jeton !== etat.jeton) return;
        const raison = erreur.name === "AbortError" ? "délai dépassé" : erreur.message;
        statut("repli", "L'IA n'a pas répondu : les textes d'origine sont affichés (" + raison + ").", true);
      })
      .finally(() => window.clearTimeout(delai));
  }

  function choisirProfil(profil) {
    const ctx = etat.courante;
    if (!ctx || profil === ctx.profil) return;
    ctx.profil = profil;
    ctx.resume = L.resumePredefini(ctx.id, ctx.produit, profil);
    ctx.source = "predefini";
    history.replaceState(null, "", "#/produit/" + encodeURIComponent(ctx.id) + "?profil=" + profil);
    app.querySelectorAll("[data-profil-choix]").forEach((b) => {
      const actif = b.dataset.profilChoix === profil;
      b.setAttribute("aria-checked", String(actif));
      b.tabIndex = actif ? 0 : -1;
    });
    const ancien = document.getElementById("resume");
    if (ancien) ancien.outerHTML = R.resume(ctx.resume, "predefini");
    majVisibilite();
    majLien();
    stopLecture();
    iaPourCourante();
    window.Acces.annoncer("Niveau de lecture : " + L.LIBELLES_PROFIL[profil].toLowerCase() + ".");
  }

  // Écoute vocale du résumé affiché.
  function etatLecture(bouton, actif) {
    bouton.textContent = actif ? "Arrêter la lecture" : "Écouter la fiche";
    bouton.setAttribute("aria-pressed", String(actif));
  }

  function stopLecture() {
    window.Acces.arreter();
    const bouton = document.getElementById("ecouter");
    if (bouton) etatLecture(bouton, false);
  }

  function basculerLecture(bouton) {
    if (window.Acces.enLecture()) return stopLecture();
    const texte = (document.getElementById("resume")?.textContent || "").replace(/\s+/g, " ").trim();
    if (!texte) return undefined;
    const lance = window.Acces.lire(texte, () => etatLecture(bouton, false));
    if (!lance) return statut("info", "La synthèse vocale n'est pas disponible dans ce navigateur.");
    return etatLecture(bouton, true);
  }

  function copierLien(bouton) {
    const champ = document.getElementById("lien-version");
    if (!champ) return;
    const confirmer = (message) => {
      bouton.textContent = message;
      window.setTimeout(() => { bouton.textContent = "Copier le lien"; }, 2500);
    };
    const selectionner = () => {
      champ.select();
      confirmer("Lien sélectionné : Ctrl + C");
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(champ.value).then(() => confirmer("Lien copié"), selectionner);
    } else {
      selectionner();
    }
  }

  // Un clic dans la page : niveau de lecture, ancres vers un bloc, écoute, copie du lien.
  app.addEventListener("click", (e) => {
    const choix = e.target.closest("[data-profil-choix]");
    if (choix) return choisirProfil(choix.dataset.profilChoix);
    const ancre = e.target.closest('a[href^="#bloc-"]');
    if (ancre) {
      e.preventDefault();
      const cible = document.getElementById(ancre.getAttribute("href").slice(1));
      if (cible) {
        cible.scrollIntoView({ behavior: mouvementReduit() ? "auto" : "smooth", block: "start" });
        cible.tabIndex = -1;
        cible.focus({ preventScroll: true });
      }
      return undefined;
    }
    const ecouter = e.target.closest("#ecouter");
    if (ecouter) return basculerLecture(ecouter);
    const copier = e.target.closest("#copier-lien");
    if (copier) return copierLien(copier);
    return undefined;
  });

  // Groupes de boutons radio : flèches, Début et Fin déplacent le choix (comme un vrai radiogroup).
  app.addEventListener("keydown", (e) => {
    const radio = e.target.closest('[role="radio"]');
    const groupe = radio && radio.closest('[role="radiogroup"]');
    if (!groupe) return;
    const boutons = [...groupe.querySelectorAll('[role="radio"]')];
    const pas = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    let cible = null;
    if (pas) cible = boutons[(boutons.indexOf(radio) + pas + boutons.length) % boutons.length];
    else if (e.key === "Home") cible = boutons[0];
    else if (e.key === "End") cible = boutons[boutons.length - 1];
    if (!cible) return;
    e.preventDefault();
    cible.focus();
    cible.click();
  });

  function chargerStatut() {
    // Intégré au jeu (?ia=non) : pas d'appel à l'IA, les textes de référence suffisent
    if (new URLSearchParams(location.search).get("ia") === "non") {
      etat.ia = false;
      etat.statutConnu = true;
      if (etat.courante) iaPourCourante();
      return Promise.resolve();
    }
    return fetch("/api/statut", { cache: "no-store" })
      .then((reponse) => (reponse.ok ? reponse.json() : { ia: false }))
      .catch(() => ({ ia: false }))
      .then((donnees) => {
        etat.ia = Boolean(donnees.ia);
        etat.statutConnu = true;
        if (etat.courante) iaPourCourante();
      });
  }

  function afficher() {
    const route = lireRoute();
    window.Acces.arreter();
    etat.jeton++;
    if (etat.requete) {
      etat.requete.abort();
      etat.requete = null;
    }
    etat.courante = null;
    if (route.vue === "accueil") V.accueil(app, etat.moyenne);
    else if (route.vue === "conseil") V.conseil(app);
    else if (route.vue === "produit") vueProduit(route.id, route.profil);
    else V.introuvable(app, "Cette adresse ne correspond à aucune page du prototype.");
    titrer(route);
    window.scrollTo(0, 0);
    principal.focus({ preventScroll: true });
  }

  window.addEventListener("hashchange", afficher);
  afficher();
  chargerStatut();
})();
