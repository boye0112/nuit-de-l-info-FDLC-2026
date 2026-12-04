# Une nuit au Casino · MUSEUM 2046 - Prototype 3D (three.js)

Prototype jouable pour la Nuit de l'Info 2026. Fichier principal : `museum-prototype.html`.
Version fusionnée : la base est le prototype du casino (cartes, salles, Hall of Fame, rue la nuit),
et l'on y a ajouté la ville ouverte de la version « ville » : quartier à parcourir, stand Décathlon
avec ses fiches (capsules), vélo d'essai et voiture à conduire, trafic, passants, mini-carte.
Les photos fournies habillent quelques façades (stand, tour, musée) et les fiches.

```
museum-prototype.html   page : accueil, HUD, mini-carte, bulle « E », cartel, fiche, fondu, ordre de chargement
js/vendor/three.min.js  three.js r150 (licence MIT), copié en local : marche sans internet
js/contenu.js           THEMES, ROOMS, ROOM_STYLE, salles ouvertes (ACTIVE_ROOMS), réglages, PHOTOS (interrupteur des photos)
js/photos.js            les photos fournies, encodées en JPEG dans le fichier (const IMAGES)
js/produits.js          données des deux produits (CAPSULES_PRODUITS), copiées des fichiers velo.json et chaussettes.json
js/etat.js              jetons, cartes, salles visitées (remis à zéro à chaque lancement), HUD, messages
js/dessins.js           outils de dessin 2D, icônes, dessins des objets exposés (ART)
js/textures3d.js        PALETTE, couleurs adoucies (doux, tube), textures : sol, murs, enseignes, cartes, tableaux, cartels
js/personnages3d.js     visiteur, figurants, patron du casino, croupier ; animations de marche et de gestes
js/moteur3d.js          rendu, reflets, halos, caméra, déplacement (avec inertie), collisions, clics, niveaux
js/decor3d.js           mobilier du casino (machines à sous, roulettes, poker, lustres) et objets des salles
js/rue3d.js             rue la nuit et façade du casino, ouverture des portes ; appelle la ville
js/ville3d.js           ville ouverte : îlots, boulevard en anneau, trafic, passants, stand Décathlon, voiture, vélo, mini-carte
js/plaza3d.js           salle de jeu : table du croupier, tirage des cartes, portes des salles, Hall of Fame, sortie
js/salle3d.js           salle à thème : tableaux, cartels, hologramme central, sortie
js/hall3d.js            Hall of Fame : un socle par salle, hologramme si visitée
js/capsule.js           fiches produit : usages, lecture, curseurs, récompense de jetons
css/v2-ui.css           pastilles des cartes et fenêtre du cartel
css/capsule.css         fenêtre des fiches produit
```
Les scripts partagent leurs variables globales et sont chargés dans l'ordre ci-dessus. Ne pas changer cet ordre.

## Lancer avec le serveur local (recommandé)
Il faut [Node.js](https://nodejs.org). Aucun `npm install` n'est nécessaire.

- macOS : double-cliquer sur `lancer-mac.command` (la première fois : clic droit > Ouvrir).
- Windows : double-cliquer sur `lancer-windows.bat`.
- Ou dans un terminal, depuis ce dossier : `node serveur.js`

Le jeu s'ouvre sur http://localhost:8046/museum-prototype.html.
Le terminal affiche aussi une adresse « Sur le même réseau ». Un collègue sur le même wifi peut l'ouvrir pour jouer à la version en cours.
Autre port : `PORT=3000 node serveur.js`. Arrêter : Ctrl + C.
Le serveur désactive le cache : il suffit de recharger la page après une modification du code.

## Sans serveur
Ouvrir directement `museum-prototype.html` dans un navigateur marche aussi.
three.js est dans `js/vendor/`, donc aucune connexion internet n'est nécessaire.

## Commandes
| Action | Touche |
|------|---------|
| Marcher | Z Q S D, W A S D ou flèches |
| Courir | Maj |
| Tourner la caméra | glisser la souris (la caméra se recale derrière le visiteur quand il marche) |
| Zoom | molette |
| Agir (parler, badger, ouvrir une fiche, monter ou descendre d'un véhicule, regarder un tableau, sortir) | E |
| Entrer dans le casino | clic sur la plaque dorée de la porte, ou E devant la porte |
| Conduire la voiture ou le vélo | Z Q S D ou flèches (E pour monter et pour descendre) |
| Choisir une carte | clic ou 1 2 3 |
| Sortir d'une salle / fermer le cartel, la fiche / annuler le tirage | Échap |

La caméra s'arrête avant les murs, pour ne jamais passer à travers.

## Parcours
Chaque lancement du site repart de zéro : jetons, cartes, salles visitées et fiches lues sont remis à zéro.

1. **Page d'accueil.** La caméra tourne devant le casino. Le bouton « Commencer la visite » lance la partie.
2. **La ville.**
   - On part de la rue du casino, la nuit. La rue est une grande avenue : on peut marcher, courir, la traverser, aller vers l'est ou l'ouest.
   - Au sud, une rangée d'immeubles, des rues transversales, et un boulevard en anneau où circule le trafic.
   - Les immeubles bloquent le passage. Les passants vont et viennent sur les trottoirs.
   - La mini-carte en haut à droite montre les immeubles, le casino, le stand (en bleu clair), les véhicules et le joueur.
   - En approchant, le patron dit « Bienvenue dans mon casino ».
   - Un clic sur la plaque dorée (ou E devant la porte) : le visiteur va jusqu'au tapis rouge, la plaque s'efface, les battants s'ouvrent, puis il entre.
3. **Stand Décathlon (façade bleue, sur l'avenue, au sud-est).**
   - Deux socles devant la boutique : le vélo gravel et les chaussettes.
   - E devant un socle ouvre la fiche du produit. La fiche garde les mêmes usages que la version « ville » : pluie, chemins, taille, essai, technique.
   - Chaque usage lu rapporte +5 jetons, une seule fois par fiche.
   - Le vélo d'essai : la fiche « Tester » (ou « Rouler ») amène le vélo à côté de soi et on monte dessus.
   - Les chaussettes enfilées (fiche « Enfiler ») font marcher 30 % plus vite. C'est un effet de jeu, pas une donnée du fichier produit.
4. **Véhicules.**
   - Une voiture rouge est garée sur le trottoir nord de l'avenue. Un vélo d'essai est garé à côté.
   - E pour monter. ZQSD ou flèches pour conduire. E pour descendre, à côté du véhicule.
   - Le trafic du boulevard est un obstacle : on ne passe pas à travers.
5. **Salle de jeu du casino.**
   - On parle au croupier (E près de la table).
   - Autour : moquette de casino, allée de marbre, lustres de cristal, machines à sous (E devant une machine pour tirer le levier, sans jetons), roulettes, tables de poker, joueurs et un serveur qui fait le tour de la salle.
   - La grande porte au sud ramène dans la rue.
6. **Tirage des cartes.**
   - La caméra passe en plan rapproché et trois cartes sont distribuées sur la table.
   - On en choisit une : elle se retourne, puis vient dans la main du visiteur. On gagne +1 jeton.
7. **Ouverture d'une porte.** Devant la porte du thème de la carte, on appuie sur E.
   - La carte vole jusqu'au lecteur, le voyant passe au vert et les battants coulissent.
   - Le visiteur entre dans le couloir, puis arrive dans la salle par un fondu.
   - Sans la carte, la porte tremble et les lasers clignotent.
8. **Salle à thème.**
   - Les tableaux sont encadrés, éclairés par un spot et marqués d'un cercle au sol.
   - Chaque salle a des objets liés à son thème (voir `decorSalle` dans `js/decor3d.js`) :
     - Sciences : paillasse et fioles, atome qui tourne, pendule de Newton, tableau noir, bibliothèque ;
     - Médecine : double hélice d'ADN, moniteur cardiaque, lit d'hôpital, gélules en vitrine, microscope ;
     - Espace : fusée, planètes suspendues, satellite, casque d'astronaute, petit robot d'exploration, ciel étoilé ;
     - Sport : piste et haies, podium et coupe, panier de basket avec ballon qui rebondit, médailles, haltère, chronomètre.
   - E ouvre le cartel : date, inventeurs, fait, impact.
   - Un hologramme tourne au centre de la salle.
   - Première visite d'une salle : +5 jetons.
   - Pour revenir au hall, utiliser la porte SORTIE ou Échap.
9. **Hall of Fame.** Il s'ouvre à 50 % des salles visitées (2 sur 4). Chaque salle visitée y a son socle avec son hologramme.

## Photos
- Les photos fournies sont dans `js/photos.js`, encodées dans le fichier : aucune image externe n'est lue.
- Elles apparaissent sur le stand (vélo, chaussettes), sur la tour (sur quatre faces), sur le musée (façade nord, photo de salle de jeu), sur le panneau publicitaire du trottoir nord, et sur les fiches.
- Pour une version sans images : mettre `PHOTOS = false` dans `js/contenu.js`. Les panneaux reprennent une couleur unie, les immeubles gardent leur texture dessinée, et les fiches restent sans photo.
- Droits : les photos (produits et lieux) ont été fournies par l'équipe, et la marque Décathlon apparaît sur le stand. Vérifier les droits avant une diffusion publique.

## Croupier
Le plan d'équipe prévoit un croupier réduit à ses mains, mais le prototype affiche un croupier complet.
Pour revenir aux mains seules, mettre `CROUPIER_COMPLET = false` dans `js/contenu.js`.

## Où modifier quoi (pour éviter de se marcher dessus)
| Fichier | À modifier pour… |
|------|---------|
| `js/contenu.js` | les thèmes, les salles et les faits. Aucun fait inventé : sinon « à vérifier ». `ROOM_STYLE` donne les couleurs de chaque salle. `ACTIVE_ROOMS` liste les salles ouvertes. `PHOTOS` allume ou éteint les photos |
| `js/ville3d.js` | la ville : immeubles (`villeImmeuble`, listes dans `ajouterVille`), boulevard (`ANNEAU`), stand, emplacements des véhicules, trafic et passants, mini-carte (`dessinerCarte`) |
| `js/capsule.js` | le contenu des fiches (`blocsPour`, `USAGES`), les curseurs, la récompense (`GAIN_FICHE`) |
| `js/produits.js` | les données des produits (copiées des fichiers source ; ne rien inventer ici) |
| `js/photos.js` | les photos fournies, encodées en JPEG et redimensionnées pour garder un fichier léger |
| `js/dessins.js` | le dessin d'un objet exposé (`ART`) ou d'une icône |
| `js/textures3d.js` | l'ambiance générale (`PALETTE`), l'adoucissement des couleurs (`doux`, `tube`), les textures |
| `js/rue3d.js` | la façade du casino, la phrase du patron (`PHRASE_PATRON`), les voitures qui passent sur l'avenue |
| `js/decor3d.js` | les machines à sous, roulettes, lustres, et les objets des salles (`decorSalle`) |
| `js/plaza3d.js` | la salle de jeu, la table, le tirage, les portes (`DOORS`, `entrer`, `refreshDoorStates`) |
| `js/salle3d.js` | l'agencement d'une salle (`SALLE`, `placesTableaux`) |
| `js/hall3d.js` | le Hall of Fame |
| `js/moteur3d.js` | la caméra, les touches (`ENTREES`), la vitesse, les collisions. À toucher avec prudence : tout en dépend |

Chaque niveau est un objet renvoyé par `rue3D`, `plaza3D`, `salle3D` ou `hall3D`. Il contient :
- `groupe`, `obstacles`, `plafond`, `depart`, `cliquables` ;
- `proche()`, qui renvoie l'action proposée avec E ;
- `echap()`, `enEngin()` et `update(dt, t)` ;
- `carte` (vrai seulement dans la ville, pour afficher la mini-carte).

On change de niveau avec `charger(fabrique)`.

## Ambiance
- **Dehors :** ville de nuit avec immeubles aux fenêtres allumées, lampadaires, chaussée mouillée, étoiles et lune, trafic sur le boulevard.
- **Casino :** façade prune et or. L'enseigne est cerclée d'ampoules en chenillard.
- **Salle de jeu :** tons bordeaux, or et vert feutre.
- **Salles à thème :** gardent leur style futuriste aux couleurs adoucies.

Les métaux reflètent une petite scène de studio (`environnement()` dans `js/moteur3d.js`). Les lumières ont des halos (`halo()`).

## Salles disponibles (4 ouvertes, 3 en réserve)
| Salle | Sous-titre (`ROOM_STYLE`) |
|------|---------|
| Sciences et découvertes | Cabinet des découvertes |
| Médecine et santé | Laboratoire du vivant |
| Exploration spatiale | Station orbitale |
| Sport et performance | Stade des records |
| Intelligence artificielle (fermée) | Salle des machines pensantes |
| Environnement et climat (fermée) | Serre de la planète |
| Technologies et société (fermée) | Réseau des écrans |

Pour ouvrir une salle en réserve, ajouter son id dans `ACTIVE_ROOMS`.

## Règles
- Le Hall of Fame s'ouvre à 50 % des salles visitées.
- Jetons : +1 par carte, +5 par salle, +5 par fiche lue. Ils ne sont jamais achetables avec de l'argent réel.
- La progression n'est pas gardée : recharger la page recommence la visite depuis l'accueil.

Faits à contrôler avant la démo :
- le record du 100 m, marqué « à vérifier » dans le texte ;
- les inventeurs, marqués « à compléter », pour l'ARN messager, Kyoto et l'accord de Paris.
- le nom du produit « Chaussettes de sport hautes rs 100 » vient du fichier source : vérifier l'orthographe.

## Adapter les fiches avec l'IA (optionnel)

Sur une fiche produit (chaussettes, vélo), le bouton « Adapter avec l'IA » réécrit les textes selon le profil choisi (débutant, intermédiaire ; le profil expert garde les textes d'origine). Le texte est réécrit à partir du texte du fichier, sans information ajoutée.

- Lancer le serveur avec une clé : `ANTHROPIC_API_KEY=votre_cle node serveur.js`
- La clé reste sur le serveur : elle n'est jamais envoyée au navigateur.
- Sans clé, le jeu fonctionne normalement : seuls les textes d'origine sont affichés et le bouton n'apparaît pas.
- Modèle utilisé : `claude-haiku-5-5`.

## Vélo d'essai : casque, accessoires, lampe et sonnette

- Avant de monter sur le vélo, un choix d'équipement s'affiche : un **casque** (obligatoire, quatre couleurs) et un **accessoire arrière** facultatif (siège enfant ou remorque). Un enfant est installé avec l'accessoire choisi.
- Pendant la conduite : **L** allume ou éteint la lampe, **B** fait sonner la sonnette.
- Casques et accessoires sont ajoutés par le musée : leur fiche technique n'est pas dans le fichier produit.

## Défi Décathlon : Description Produit Caméléon (Smart description)

Le stand Décathlon du musée est le lieu du défi. Deux fiches produit, deux interfaces différentes : une fiche simple pour les chaussettes (objet basique) et une fiche technique pour le vélo Gravel (objet technique).

**Niveau 1 : interface à géométrie variable**
- Deux gabarits distincts (`fiche-basique`, `fiche-technique`) : sections, rubriques, widgets et disposition changent selon l'objet.
- Chaussettes : choix de la pointure, zones du pied, enfiler les chaussettes, lot documenté (un seul lot dans le fichier : aucun autre n'est inventé).
- Vélo : caractéristiques clés en tête (cadre, transmission, pneus, freins, fourche, charge), guide de taille, essais de pneu, charge et taille, pièces détachées référencées, disponibilité en atelier signalée comme non documentée.

**Niveau 2 : créativité UX et écosystème sportif**
- Guide des tailles : curseur de pointure ou de hauteur, avec le conseil du guide (« entre deux tailles, la plus petite »).
- Recommandations contextuelles : sur les parcours « chemins », casque, lampe et sonnette, siège enfant ou remorque. Ces équipements sont ajoutés par le musée et n'ont pas de fiche technique.
- Seconde vie et réparabilité : affichées comme « manquantes » quand le fichier ne les documente pas. Seul un scénario 2046 imaginé est présenté, étiqueté comme tel.
- Mise en situation : conseils par parcours (pluie, sentier, route).

**Niveau 3 : accessibilité**
- Boutons à état (`aria-pressed`), légendes et libellés, annonce de l'état de l'IA (`role="status"`).
- Modes : lecture épurée, texte plus grand, contraste renforcé, synthèse vocale (« Écouter »).
- Navigation au clavier : Tab et flèches dans les contrôles, Échap pour fermer la fiche.
- À vérifier avant le jury : contrastes sur l'ensemble des écrans et navigation complète sans souris.

**Niveau 4 : personnalisation et IA contextuelle**
- Trois profils : débutant, intermédiaire, expert. Le débutant reçoit des textes simplifiés, l'intermédiaire un texte structuré, l'expert garde les textes précis du fichier.
- L'IA réécrit le texte du fichier (modèle `claude-haiku-5-5`) avec une consigne stricte : ne rien ajouter, garder les chiffres et les unités.
- Secours : sans clé ou si l'API ne répond pas, les textes d'origine (et les textes simplifiés écrits à la main) restent affichés.
- Tri des avis : non réalisé. Le fichier ne contient que la note (4,46) et le nombre d'avis (137), pas les textes.

**Choix techniques**
- Un seul fichier HTML en three.js pour le musée. Les données produit sont copiées du fichier fourni, sans valeur inventée.
- Le serveur Node (`serveur.js`) ne fait que servir le jeu et relayer la requête IA. La clé `ANTHROPIC_API_KEY` reste sur le serveur, jamais dans le navigateur.
- Aucune dépendance npm : Node 18 ou plus suffit.

**Difficultés rencontrées**
- Le fichier produit ne documente ni les lots, ni l'atelier, ni la seconde vie : il a fallu l'afficher honnêtement plutôt que de le compléter.
- Le tri des avis demande des textes d'avis que le fichier ne fournit pas.
- L'IA dépend d'une clé et d'un crédit sur le compte API.

**Lancer le projet**
- En local : `node serveur.js`, puis ouvrir http://localhost:8046/museum-prototype.html
- Avec l'IA : `ANTHROPIC_API_KEY=votre_cle node serveur.js`

**Liens**
- Page déployée : à renseigner après la mise en ligne
- Code source : à renseigner après la publication du dépôt
