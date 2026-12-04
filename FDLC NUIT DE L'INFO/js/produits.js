// ----- Données produit (fichiers velo.json et chaussettes.json du défi Décathlon) -----
// Chaque valeur est copiée du fichier source ; ce qui n'y figure pas est absent ici.
const CAPSULES_PRODUITS = {
 "gravel": {
  "nom": "Vélo gravel SRAM Apex 1x12v, GRVL AF Beige",
  "marque": "VAN RYSEL",
  "nature": "vélo gravel",
  "accroche": "En quête de liberté et de nature? Sa transmission SRAM Apex mécanique 12 vitesses, ses pneus en 45mm de large et ses freins à disques hydrauliques vous porteront hors des sentiers battus en sécurité.",
  "prix": 1149.99,
  "prixAvant": 1349.99,
  "couleur": "beige crème",
  "composition": "Cadre: 100.0% Aluminium",
  "tailles": [
   {
    "label": "XS",
    "dispo": true,
    "poids": "10,50",
    "hauteur": [
     154,
     165
    ]
   },
   {
    "label": "S",
    "dispo": true,
    "poids": "10,70",
    "hauteur": [
     165,
     173
    ]
   },
   {
    "label": "M",
    "dispo": true,
    "poids": "10,88",
    "hauteur": [
     173,
     180
    ]
   },
   {
    "label": "L",
    "dispo": true,
    "poids": "10,95",
    "hauteur": [
     180,
     188
    ]
   },
   {
    "label": "XL",
    "dispo": true,
    "poids": "10,98",
    "hauteur": [
     188,
     200
    ]
   },
   {
    "label": "XXL",
    "dispo": true,
    "poids": null,
    "hauteur": null
   }
  ],
  "hauteursDoc": {
   "XS": [
    154,
    165
   ],
   "S": [
    165,
    173
   ],
   "M": [
    173,
    180
   ],
   "L": [
    180,
    188
   ],
   "XL": [
    188,
    200
   ]
  },
  "cadrePoidsM": "1870 g",
  "poidsM": "10,88 kg",
  "pneus": "Hutchinson Touareg 45x700 mm, 590 g par pneu, tubeless ready",
  "pneusMax": "50 mm",
  "freins": "Freins à disque hydrauliques SRAM APEX D1 - 160mm à l'avant et à l'arrière",
  "transmission": "Transmission SRAM APEX 12 vitesses - Mono plateau 40T - Cassette 11/44",
  "charge": "Ne pas dépasser le poids maximal cycliste + équipement de 110 Kg",
  "fourche": "Fourche carbone, garantie 5 ans",
  "garantie": "2 Garantie à vie pour le cadre, 5 ans pour la fourche carbone, 2 ans pour la peinture et composants.",
  "entretien": "Après le lavage, frottez avec un chiffon sec pour éliminer toute trace d'humidité. Lubrifiez la transmission et rangez le vélo dans un endroit frais et sec, à l'abri des produits corrosifs et de l'air salin.",
  "tests": "Norme ISO 4210: RIGIDITE LATERALE, ABSORPTION FRONTALE DE LA FOURCHE, CONFORT (GEOMETRIE)\\nTESTS TERRAINS : LONGUES DUREES, RANDO GRAVEL, de nombreuses sorties ",
  "avis": {
   "notation": 4.46,
   "count": 137
  },
  "niveau": "confirmé",
  "sports": [
   "cyclotourisme",
   "gravel"
  ],
  "stickers": "8486947",
  "pieces": true,
  "notice": true,
  "co2": null,
  "gamme": "Le gravel AF est le nouveau vélo que nous avons développé pour vos sorties régulières en gravel et vos premières aventures en bikepacking. Si vous recherchez le plaisir et l'évasion, ce vélo est fait pour vous. La géométrie a été améliorée afin de rendre le…",
  "taille_guide": "Le choix de la taille d'un vélo dépend de votre taille, mais également de votre morphologie (longueur des jambes et amplitude des bras). Si vous êtes entre 2 tailles, en prenant la plus petite, vous aurez une position plus confortable et plus maniable sur les chemins gravel. XS : 154 - 165 cm S :…"
 },
 "chaussettes": {
  "nom": "Chaussettes de sport hautes rs 100",
  "marque": "DECATHLON",
  "nature": "chaussettes",
  "accroche": "Cette chaussette de tennis Artengo à majorité coton , permet de débuter la pratique du tennis en toute confiance, avec un produit adapté aux contraintes de ce sport. Vendues en lot de 3 paires.",
  "prix": 3,
  "lot": "lot de 3 paires",
  "couleur": "noir (modèle du fichier)",
  "composition": "79.0% Coton, 1.0% Élasthanne, 2.0% Polyamide, 18.0% Polyester",
  "tailles": [
   {
    "label": "35/38",
    "dispo": false,
    "poids": 0.112
   },
   {
    "label": "39/42",
    "dispo": false,
    "poids": 0.12
   },
   {
    "label": "43/46",
    "dispo": false,
    "poids": 0.138
   }
  ],
  "poids": "0.112 kg",
  "renforts": [
   "Talon et pointe renforcés pour plus de résistance.",
   "Renforts bouclettes sur les zones de frottement. Confort du coton.",
   "Chaussette formée pour épouser le pied. Bonne élasticité donnée par l'élasthanne"
  ],
  "bouclette": "Au niveau de la bouclette, le tissu est plus épais (plus de matière à cet endroit) ce qui vous procure plus de résistance et plus de confort. Sur cette chaussette de sport Artengo, nous retrouvons de la bouclette sous le talon, sous les orteils et la plante des pieds.",
  "co2": {
   "total": 1.45,
   "utilisation": 0.44,
   "transport": 0.04,
   "finDeVie": 0.014,
   "production": 0.0
  },
  "entretien": "Laver avec un programme délicat. Laver avant la première utilisation.",
  "tests": "Avant d'être vendues, nos chaussettes de sport Artengo subissent des tests en laboratoire et sur le terrain. Des tests en laboratoires sont menés pour valider les éléments suivants : toxicologie, résistance aux UV, résistance à l’abrasion, vieillissement accéléré et la résistance aux lavages répétés. Les tests…",
  "avis": {
   "notation": 4.76,
   "count": 6927
  },
  "niveau": "débutant",
  "sports": [
   "badminton",
   "frescobol",
   "padel",
   "racquetball",
   "speedball",
   "squash"
  ],
  "pieces": true
 }
};
