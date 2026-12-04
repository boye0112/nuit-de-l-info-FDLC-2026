# Une nuit au Casino · Musée 2046

Projet de l'équipe pour la **Nuit de l'Info 2026**. Le dépôt regroupe deux éléments :

1. **Le musée-casino** : un jeu 3D jouable dans le navigateur (three.js, sans installation). On visite le hall, les salles et la ville, et on cherche des logos de la Nuit de l'Info à la roulette.
2. **Le défi Décathlon « Description produit caméléon »** : une présentation produit qui adapte le texte au niveau du lecteur (débutant, intermédiaire, expert). Elle est intégrée au jeu : la fiche s'ouvre depuis le stand Décathlon, et elle reste accessible seule sur `/decathlon/`.

**Démo en ligne** : https://une-nuit-au-musee.onrender.com/museum-prototype.html

Tout le code du jeu se trouve dans le dossier [`FDLC NUIT DE L'INFO/`](./FDLC%20NUIT%20DE%20L'INFO).

## Lancer en local

Prérequis : [Node.js](https://nodejs.org) 18 ou plus récent. Aucune dépendance à installer.

```bash
cd "FDLC NUIT DE L'INFO"
node serveur.js
```

Puis ouvrir http://localhost:8046/museum-prototype.html

- Sur Mac, double-cliquer sur `lancer-mac.command`. Sous Windows, lancer `lancer-windows.bat`.
- Pour changer de port : `PORT=3000 node serveur.js`.

## Commandes du jeu

| Touche | Action |
|---|---|
| Z Q S D / flèches | Se déplacer (et conduire le vélo ou la voiture) |
| Souris | Tourner la caméra, molette pour zoomer |
| E | Agir : ouvrir une porte, une fiche, la roulette, monter dans un véhicule |
| L | Allumer ou éteindre la lampe du vélo |
| B | Sonnette du vélo |
| Échap | Fermer une fenêtre |

## Parcours et fin du jeu

- Un **logo de la Nuit de l'Info** trouvé à la roulette allume toute la ville.
- La **fin du jeu** se débloque après la visite des 4 salles et la découverte d'un logo.
- La ville propose un **vélo d'essai** et un **vélo en libre-service** à la station, à côté du stand Red Bull. Le casque est obligatoire : on choisit sa couleur et l'équipement arrière (siège enfant ou remorque) avant de monter.
- Le **stand Décathlon** ouvre les fiches produit. Des panneaux au carrefour indiquent le chemin vers Red Bull, Décathlon et les chaussettes.

## Intelligence artificielle (facultative)

Le site fonctionne **sans clé**. Sans clé, les textes affichés sont construits à partir des fichiers du défi.

Avec une clé Anthropic, le serveur peut reformuler les fiches Décathlon. Chaque nombre de la réponse doit figurer dans la fiche produit d'origine, sinon la réponse est refusée.

- La clé se donne uniquement dans une variable d'environnement : `ANTHROPIC_API_KEY`. Elle ne doit jamais être écrite dans le code ni dans le dépôt.
- Dans le jeu, la fiche Décathlon est ouverte sans IA (`?ia=non`).

## Données et règle de non-invention

Les données produit viennent des fichiers `velo.json` et `chaussettes.json` du défi. Chaque valeur affichée est copiée de ces fichiers. Ce qui n'y figure pas n'est pas affiché : aucun prix, aucune référence ni aucune caractéristique n'est inventée.

Les photos marquées « photo d'illustration » ne montrent pas toujours le coloris exact du fichier, et la légende le précise.

## Déploiement sur Render (gratuit)

1. Sur Render, créer un **Web Service** à partir de ce dépôt.
2. Renseigner :
   - **Runtime** : Node
   - **Build Command** : `echo ok`
   - **Start Command** : `cd "FDLC NUIT DE L'INFO" && node serveur.js`
   - **Plan** : Free
3. Aucune variable d'environnement n'est obligatoire.

Sur le plan gratuit, le service se met en veille après une période d'inactivité. La première ouverture peut alors prendre environ une minute.

Pour activer l'IA, ajouter `ANTHROPIC_API_KEY` dans l'onglet **Environment**, puis redéployer.

## Structure

```
FDLC NUIT DE L'INFO/
├── museum-prototype.html   page du jeu
├── serveur.js              serveur Node : sert les fichiers, relais IA facultatif
├── js/                     logique du jeu (ville, roulette, fiches, marques, décor 3D)
├── css/                    styles du jeu
├── decathlon/              prototype Décathlon, intégré au jeu
├── render.yaml             configuration de déploiement
└── lancer-mac.command      lancement local (macOS)
    lancer-windows.bat      lancement local (Windows)
```

## Équipe

**Réalisé par** Mathieu Parisot, Boyecheick KEITA, Antonio BOUTROS, Josue MER, Nawfel LARBI, Mohamed BETKA.

**Avec la participation de** une touche d'IA.

**Remerciements** à Mr DELBOT et à La MIAGE de Nanterre.

## Le défi

Défi Décathlon « Description produit caméléon » : https://www.nuitdelinfo.com/defis/01a1d3ab-7a58-7620-8e3b-b460b643ae18
