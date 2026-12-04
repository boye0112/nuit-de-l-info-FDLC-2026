/* Pages d'accueil, « Me conseiller » et page introuvable. */
(function (racine) {
  "use strict";
  const V = racine;
  const L = window.Logique;
  const R = window.Rendu;
  const P = window.PRODUITS;

  const TRI = [
    { cle: "note", libelle: "Note corrigée" },
    { cle: "avis", libelle: "Nombre d'avis" },
    { cle: "prix", libelle: "Prix croissant" }
  ];

  const carteProduit = (id, moyenne) => {
    const p = P[id];
    const technique = L.gabarit(p).type === "technique";
    const note = L.noteCorrigee(p.avis, moyenne);
    const nature = p.nature.charAt(0).toUpperCase() + p.nature.slice(1);
    return '<article class="panneau ' + (technique ? "panneau-technique" : "panneau-simple") +
      '" aria-labelledby="titre-' + id + '">' +
      '<img class="panneau-photo" src="' + (technique ? "assets/photos/gravel.jpg" : "assets/photos/chaussettes.jpg") +
      '" width="640" height="640" alt="">' +
      '<p class="etiquette">' + (technique ? "Fiche technique" : "Fiche essentielle") + "</p>" +
      '<h2 id="titre-' + id + '"><a href="#/produit/' + id + '">' + R.echapper(p.nom) + "</a></h2>" +
      '<p class="panneau-meta">' + R.echapper(p.marque) + ". " + R.echapper(nature) + ".</p>" +
      '<p class="note-ligne">Note corrigée : ' + L.decimalFr(note.toFixed(2)) + " / 5. " +
      L.confiance(p.avis.count).libelle + ".</p>" +
      '<p class="prix-liste">' + L.euros(p.prix) + "</p>" +
      '<a class="bouton" href="#/produit/' + id + '">Voir la fiche</a></article>';
  };

  V.accueil = (app, moyenne) => {
    let tri = "note";
    app.innerHTML = '<section class="intro" aria-labelledby="titre-accueil">' +
      '<h1 id="titre-accueil">Deux produits, deux mises en page</h1>' +
      '<p class="lead">Une chaussette et un vélo n\'ont pas les mêmes informations. La fiche suit ce que le fichier ' +
      "renseigne réellement, puis vous laisse choisir votre niveau de lecture.</p>" +
      '<div class="actions-intro"><a class="bouton" href="#/produit/gravel">Voir le vélo gravel</a>' +
      '<a class="bouton-secondaire" href="#/conseil">Me conseiller</a></div></section>' +
      '<div class="barre-filtres"><fieldset><legend>Trier les produits</legend>' +
      '<div class="chips" role="group" aria-label="Trier les produits">' +
      TRI.map((t) => '<button type="button" data-tri="' + t.cle + '" aria-pressed="' + (t.cle === tri) + '">' +
        t.libelle + "</button>").join("") +
      "</div></fieldset></div>" +
      '<div id="panneaux" class="panneaux"></div>' +
      '<p class="precision">La note corrigée tient compte du nombre d\'avis. Le fichier ne contient pas de texte ' +
      "d'avis : le tri ne porte pas sur le contenu des commentaires.</p>";

    const panneaux = app.querySelector("#panneaux");
    const afficherPanneaux = () => {
      panneaux.innerHTML = L.trier(Object.keys(P), P, tri, moyenne).map((id) => carteProduit(id, moyenne)).join("");
    };
    app.querySelectorAll("[data-tri]").forEach((bouton) => {
      bouton.addEventListener("click", () => {
        tri = bouton.dataset.tri;
        app.querySelectorAll("[data-tri]").forEach((b) => b.setAttribute("aria-pressed", String(b === bouton)));
        afficherPanneaux();
        window.Acces.annoncer("Produits triés : " + bouton.textContent.toLowerCase() + ".");
      });
    });
    afficherPanneaux();
  };

  const choix = (nom, valeur, titre, detail) =>
    '<label><input type="radio" name="' + nom + '" value="' + valeur + '"><span>' + titre +
    "<small>" + detail + "</small></span></label>";

  V.conseil = (app) => {
    app.innerHTML = '<section class="conseil-page" aria-labelledby="titre-conseil">' +
      '<h1 id="titre-conseil">Quelle fiche regarder ?</h1>' +
      "<p class=\"lead\">Deux réponses suffisent. Rien n'est enregistré : la fiche s'ouvre directement avec le niveau choisi.</p>" +
      '<form id="form-conseil" class="questions" novalidate>' +
      '<fieldset class="question"><legend>Ce que vous cherchez</legend><div class="choix">' +
      choix("pratique", "gravel", "Un vélo pour les chemins et les longues sorties",
        "Vélo gravel, avec la pratique cyclotourisme indiquée dans le fichier.") +
      choix("pratique", "chaussettes", "Des chaussettes de sport",
        "Pour les pratiques du fichier : badminton, padel, squash et autres.") +
      "</div></fieldset>" +
      '<fieldset class="question"><legend>Votre niveau de lecture</legend><div class="choix">' +
      choix("profil", "debutant", "Débutant", "Mots simples, glossaire et avantages concrets.") +
      choix("profil", "intermediaire", "Intermédiaire", "Caractéristiques principales et conseils d'entretien.") +
      choix("profil", "expert", "Expert", "Toutes les données du fichier, sans vulgarisation.") +
      "</div></fieldset>" +
      '<div><button type="submit" class="bouton">Voir la fiche adaptée</button></div>' +
      "</form>" +
      '<div id="resultat-conseil" class="resultat" aria-live="polite"></div>' +
      '<p class="precision">Pratiques couvertes par le fichier : ' + R.echapper(L.sportsDuCatalogue(P).join(", ")) + ".</p>" +
      "</section>";

    const form = app.querySelector("#form-conseil");
    const zone = app.querySelector("#resultat-conseil");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const donnees = new FormData(form);
      const pratique = donnees.get("pratique");
      const profil = donnees.get("profil");
      if (!pratique || !profil) {
        zone.innerHTML = '<p class="message message-erreur" role="alert">Répondez aux deux questions pour obtenir une fiche.</p>';
        return;
      }
      const reco = L.recommander(P, pratique, profil);
      zone.innerHTML = "<p>Fiche proposée : <strong>" + R.echapper(P[reco.id].nom) + "</strong>, niveau " +
        R.echapper(L.LIBELLES_PROFIL[profil].toLowerCase()) + ".</p>" +
        (reco.alerte ? '<p class="message message-info">' + R.echapper(reco.alerte) + "</p>" : "") +
        '<p><a class="bouton" href="#/produit/' + reco.id + "?profil=" + profil + '">Ouvrir la fiche</a></p>';
      zone.tabIndex = -1;
      zone.focus();
    });
  };

  V.introuvable = (app, message) => {
    app.innerHTML = '<section class="conseil-page" aria-labelledby="titre-404"><h1 id="titre-404">Page introuvable</h1>' +
      '<p class="lead">' + R.echapper(message) + "</p>" +
      '<p><a class="bouton" href="#/">Retour aux produits</a></p></section>';
  };

  return V;
})(window.Vues = {});
