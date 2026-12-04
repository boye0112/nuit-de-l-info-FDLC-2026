// Données produits du défi « Description Produit Caméléon » (Nuit de l'Info 2026).
// Source : fichiers velo.json et chaussettes.json du défi. Chaque valeur est vérifiée contre ces fichiers
// (voir README). Cinq champs ne sont pas repris mot pour mot, sans changer le fait : le poids du cadre
// (« 1870gr » dans le fichier), les pneus et la fourche (résumés des fonctionnalités du fichier), la liste
// des couleurs des chaussettes, et le carbone des chaussettes arrondi à trois décimales (kg de CO2e).
// Une valeur absente du fichier est absente ici : l'interface l'affiche comme « non renseigné ».
// Les textes qui se terminent par « … » sont tronqués dans le fichier source.
var PRODUITS = {
  gravel: {
    nom: "Vélo gravel SRAM Apex 1x12v, GRVL AF Beige",
    marque: "VAN RYSEL",
    nature: "vélo gravel",
    accroche: "En quête de liberté et de nature? Sa transmission SRAM Apex mécanique 12 vitesses, ses pneus en 45mm de large et ses freins à disques hydrauliques vous porteront hors des sentiers battus en sécurité.",
    prix: 1149.99,
    prixAvant: 1349.99,
    couleur: "beige crème",
    composition: "Cadre: 100.0% Aluminium",
    tailles: [
      { label: "XS", dispo: true, poids: "10,50", hauteur: [154, 165] },
      { label: "S", dispo: true, poids: "10,70", hauteur: [165, 173] },
      { label: "M", dispo: true, poids: "10,88", hauteur: [173, 180] },
      { label: "L", dispo: true, poids: "10,95", hauteur: [180, 188] },
      { label: "XL", dispo: true, poids: "10,98", hauteur: [188, 200] },
      { label: "XXL", dispo: true, poids: null, hauteur: null }
    ],
    cadrePoidsM: "1870 g",
    poidsM: "10,88 kg",
    pneus: "Hutchinson Touareg 45x700 mm, 590 g par pneu, tubeless ready",
    pneusMax: "50 mm",
    freins: "Freins à disque hydrauliques SRAM APEX D1 - 160mm à l'avant et à l'arrière",
    transmission: "Transmission SRAM APEX 12 vitesses - Mono plateau 40T - Cassette 11/44",
    charge: "Ne pas dépasser le poids maximal cycliste + équipement de 110 Kg",
    fourche: "Fourche carbone, garantie 5 ans",
    garantie: "2 Garantie à vie pour le cadre, 5 ans pour la fourche carbone, 2 ans pour la peinture et composants.",
    entretien: "Après le lavage, frottez avec un chiffon sec pour éliminer toute trace d'humidité. Lubrifiez la transmission et rangez le vélo dans un endroit frais et sec, à l'abri des produits corrosifs et de l'air salin.",
    tests: "Norme ISO 4210: RIGIDITE LATERALE, ABSORPTION FRONTALE DE LA FOURCHE, CONFORT (GEOMETRIE)\nTESTS TERRAINS : LONGUES DUREES, RANDO GRAVEL, de nombreuses sorties ",
    avis: { notation: 4.46, count: 137 },
    niveau: "confirmé",
    sports: ["cyclotourisme", "gravel"],
    stickers: "8486947",
    pieces: true,
    notice: true,
    co2: null,
    gamme: "Le gravel AF est le nouveau vélo que nous avons développé pour vos sorties régulières en gravel et vos premières aventures en bikepacking. Si vous recherchez le plaisir et l'évasion, ce vélo est fait pour vous. La géométrie a été améliorée afin de rendre le…",
    taille_guide: "Le choix de la taille d'un vélo dépend de votre taille, mais également de votre morphologie (longueur des jambes et amplitude des bras). Si vous êtes entre 2 tailles, en prenant la plus petite, vous aurez une position plus confortable et plus maniable sur les chemins gravel. XS : 154 - 165 cm S :…"
  },
  chaussettes: {
    nom: "Chaussettes de sport hautes rs 100",
    marque: "DECATHLON",
    nature: "chaussettes",
    accroche: "Cette chaussette de tennis Artengo à majorité coton , permet de débuter la pratique du tennis en toute confiance, avec un produit adapté aux contraintes de ce sport. Vendues en lot de 3 paires.",
    prix: 3,
    lot: "lot de 3 paires",
    couleur: "noir, blanc, blanc ultra, noir fumé",
    composition: "79.0% Coton, 1.0% Élasthanne, 2.0% Polyamide, 18.0% Polyester",
    tailles: [
      { label: "35/38", dispo: false, poids: 0.112 },
      { label: "39/42", dispo: false, poids: 0.12 },
      { label: "43/46", dispo: false, poids: 0.138 }
    ],
    poids: "0.112 kg",
    renforts: [
      "Talon et pointe renforcés pour plus de résistance.",
      "Renforts bouclettes sur les zones de frottement. Confort du coton.",
      "Chaussette formée pour épouser le pied. Bonne élasticité donnée par l'élasthanne"
    ],
    bouclette: "Au niveau de la bouclette, le tissu est plus épais (plus de matière à cet endroit) ce qui vous procure plus de résistance et plus de confort. Sur cette chaussette de sport Artengo, nous retrouvons de la bouclette sous le talon, sous les orteils et la plante des pieds.",
    co2: { total: 1.453, utilisation: 0.442, transport: 0.038, finDeVie: 0.014, production: 0 },
    entretien: "Laver avec un programme délicat. Laver avant la première utilisation.",
    tests: "Avant d'être vendues, nos chaussettes de sport Artengo subissent des tests en laboratoire et sur le terrain. Des tests en laboratoires sont menés pour valider les éléments suivants : toxicologie, résistance aux UV, résistance à l’abrasion, vieillissement accéléré et la résistance aux lavages répétés. Les tests…",
    avis: { notation: 4.76, count: 6927 },
    niveau: "débutant",
    sports: ["badminton", "frescobol", "padel", "racquetball", "speedball", "squash", "pickleball", "tennis", "frontenis", "chistera", "pasaka", "pelote à main nue", "rebot", "xare", "pala gomme pleine", "jokari"],
    pieces: true
  }
};

if (typeof module !== "undefined" && module.exports) module.exports = PRODUITS;
