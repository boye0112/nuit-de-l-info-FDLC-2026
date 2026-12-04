/* ==========================================================
   CONTENU : modifiable ici sans toucher au reste du code.
   Les faits marqués "à vérifier" doivent être contrôlés.
   "art" choisit le dessin de la vitrine (voir ART plus bas) :
   c'est de la décoration, pas une information.
   ========================================================== */
const ALL_THEMES = [
  { id: "ia", short: "IA", name: "Intelligence artificielle", color: 0x4cc3f5, cssColor: "#4cc3f5" },
  { id: "espace", short: "ESPACE", name: "Exploration spatiale", color: 0xa78bfa, cssColor: "#a78bfa" },
  { id: "medecine", short: "MÉDECINE", name: "Médecine et santé", color: 0xf472b6, cssColor: "#f472b6" },
  { id: "climat", short: "CLIMAT", name: "Environnement et climat", color: 0x4ade80, cssColor: "#4ade80" },
  { id: "sciences", short: "SCIENCES", name: "Sciences et découvertes", color: 0xa3e635, cssColor: "#a3e635" },
  { id: "tech", short: "TECH", name: "Technologies et société", color: 0x60a5fa, cssColor: "#60a5fa" },
  { id: "sport", short: "SPORT", name: "Sport et performance", color: 0xfbbf24, cssColor: "#fbbf24" },
];

// Salles ouvertes dans le prototype (comme la version de base).
// Les autres thèmes sont prêts (contenu, décor, porte) : ajouter leur id ici pour les ouvrir.
// L'ordre compte : de haut en bas, d'abord le côté gauche puis le côté droit.
const ACTIVE_ROOMS = ["sport", "medecine", "climat", "espace"];
const THEMES = ACTIVE_ROOMS.map((id) => ALL_THEMES.find((t) => t.id === id));

// Habillage des salles en vue 3/4 : pastille du HUD, sous-titre, murs et sol en damier
const ROOM_STYLE = {
  ia:       { badge: "IA",  subtitle: "Salle des machines pensantes", darkHex: "#06122a", wallTop: "#10284a", wallBot: "#081a33", floorA: "#0b1a30", floorB: "#11243f" },
  espace:   { badge: "ESP", subtitle: "Station orbitale", darkHex: "#16092b", wallTop: "#281347", wallBot: "#170a2b", floorA: "#1c1233", floorB: "#271947" },
  medecine: { badge: "MED", subtitle: "Laboratoire du vivant", darkHex: "#2a0a1c", wallTop: "#4a1636", wallBot: "#2c0d20", floorA: "#24101d", floorB: "#301628" },
  climat:   { badge: "CLI", subtitle: "Serre de la planète", darkHex: "#06200f", wallTop: "#0f3a1e", wallBot: "#082612", floorA: "#0b2414", floorB: "#12301c" },
  sciences: { badge: "SCI", subtitle: "Cabinet des découvertes", darkHex: "#0e1a06", wallTop: "#1f3510", wallBot: "#122008", floorA: "#14200c", floorB: "#1c2c12" },
  tech:     { badge: "TEC", subtitle: "Réseau des écrans", darkHex: "#08142c", wallTop: "#132a52", wallBot: "#0a1a36", floorA: "#0d1a33", floorB: "#142442" },
  sport:    { badge: "SPO", subtitle: "Stade des records", darkHex: "#261a04", wallTop: "#47320c", wallBot: "#2b1f08", floorA: "#3a1d12", floorB: "#47241a" },
};
ALL_THEMES.forEach((t) => Object.assign(t, ROOM_STYLE[t.id]));

const ROOMS = {
  ia: {
    title: "Intelligence artificielle",
    items: [
      { art: "turing", name: "Test de Turing", date: "1950", inventors: "Alan Turing",
        fact: "Turing propose un test : une machine est jugée intelligente si on ne distingue pas ses réponses de celles d'un humain.",
        impact: "Un des premiers cadres pour se demander ce qu'est l'intelligence d'une machine." },
      { art: "chess", name: "Deep Blue", date: "1997", inventors: "IBM",
        fact: "Deep Blue bat le champion du monde d'échecs Garry Kasparov lors d'un match en règles.",
        impact: "Première victoire d'une machine sur un champion du monde en titre." },
      { art: "neural", name: "AlexNet", date: "2012", inventors: "Krizhevsky, Sutskever et Hinton",
        fact: "AlexNet remporte la compétition ImageNet 2012 avec une marge importante, grâce aux réseaux de neurones profonds.",
        impact: "Point de départ de la vague de l'apprentissage profond en vision par ordinateur." },
    ],
  },
  espace: {
    title: "Exploration spatiale",
    items: [
      { art: "sputnik", name: "Spoutnik 1", date: "4 octobre 1957", inventors: "Union soviétique",
        fact: "Spoutnik 1 est le premier satellite artificiel placé en orbite terrestre.",
        impact: "Le début de l'ère spatiale." },
      { art: "lander", name: "Apollo 11", date: "20 juillet 1969", inventors: "Neil Armstrong, Buzz Aldrin, Michael Collins (NASA)",
        fact: "Neil Armstrong et Buzz Aldrin sont les premiers humains à marcher sur la Lune.",
        impact: "Un jalon majeur de l'exploration spatiale humaine." },
      { art: "rover", name: "Sojourner", date: "1997", inventors: "NASA (mission Mars Pathfinder)",
        fact: "Sojourner est le premier rover à circuler sur Mars.",
        impact: "Ouvre la voie aux robots d'exploration martiens." },
    ],
  },
  medecine: {
    title: "Médecine et santé",
    items: [
      { art: "dna", name: "Séquençage du génome humain", date: "2003", inventors: "Projet international Génome humain",
        fact: "Le projet annonce l'achèvement de la séquence du génome humain en 2003.",
        impact: "Ouvre la voie à la médecine personnalisée et au diagnostic génétique." },
      { art: "crispr", name: "CRISPR-Cas9", date: "2012 (publication)", inventors: "Jennifer Doudna et Emmanuelle Charpentier",
        fact: "Les deux chercheuses décrivent comment utiliser CRISPR-Cas9 pour couper l'ADN à un endroit précis. Prix Nobel de chimie en 2020.",
        impact: "Un outil d'édition du génome utilisé en recherche et dans des traitements en développement." },
      { art: "vial", name: "Vaccins à ARN messager", date: "décembre 2020 (premières autorisations)", inventors: "Chercheurs et entreprises (à compléter)",
        fact: "Des vaccins à ARN messager contre la Covid-19 reçoivent leurs premières autorisations de mise sur le marché fin 2020.",
        impact: "Une nouvelle plateforme vaccinale, développée et déployée très rapidement." },
    ],
  },
  climat: {
    title: "Environnement et climat",
    items: [
      { art: "report", name: "Premier rapport du GIEC", date: "1990", inventors: "GIEC (Groupe d'experts intergouvernemental sur l'évolution du climat)",
        fact: "Le premier rapport d'évaluation du GIEC est publié en 1990.",
        impact: "Une base scientifique commune pour les négociations climatiques." },
      { art: "treaty", name: "Protocole de Kyoto", date: "décembre 1997", inventors: "Nations réunies à la COP3 (à compléter)",
        fact: "Le protocole de Kyoto est adopté en décembre 1997 et fixe des objectifs de réduction d'émissions.",
        impact: "Premier traité international à imposer des objectifs contraignants de réduction." },
      { art: "globe", name: "Accord de Paris", date: "décembre 2015", inventors: "Nations réunies à la COP21 (à compléter)",
        fact: "L'accord de Paris est adopté en décembre 2015 lors de la COP21.",
        impact: "Un cadre international pour limiter le réchauffement climatique." },
    ],
  },
  sciences: {
    title: "Sciences et découvertes",
    items: [
      { art: "radium", name: "Découverte de la radioactivité", date: "1896", inventors: "Henri Becquerel, puis Pierre et Marie Curie",
        fact: "Henri Becquerel découvre que des sels d'uranium émettent spontanément un rayonnement. Pierre et Marie Curie poursuivent ces travaux et partagent avec lui le prix Nobel de physique 1903.",
        impact: "Ouvre la physique nucléaire et des applications médicales comme la radiothérapie." },
      { art: "relativity", name: "Relativité restreinte", date: "1905", inventors: "Albert Einstein",
        fact: "Einstein publie la théorie de la relativité restreinte, dont découle la célèbre équation E = mc².",
        impact: "Change notre compréhension de l'espace, du temps et de l'énergie." },
      { art: "higgs", name: "Boson de Higgs", date: "4 juillet 2012 (annonce)", inventors: "Expériences ATLAS et CMS du CERN",
        fact: "Le CERN annonce l'observation d'une nouvelle particule compatible avec le boson de Higgs, prédit dans les années 1960.",
        impact: "Confirme un mécanisme central du modèle standard de la physique des particules." },
    ],
  },
  tech: {
    title: "Technologies et société",
    items: [
      { art: "transistor", name: "Transistor", date: "1947", inventors: "John Bardeen, Walter Brattain et William Shockley (laboratoires Bell)",
        fact: "Le premier transistor est mis au point aux laboratoires Bell. Ses inventeurs reçoivent le prix Nobel de physique en 1956.",
        impact: "Composant de base de toute l'électronique moderne, des radios aux ordinateurs." },
      { art: "web", name: "World Wide Web", date: "1989 (proposition)", inventors: "Tim Berners-Lee (CERN)",
        fact: "Tim Berners-Lee propose au CERN un système de documents reliés par des liens hypertextes, qui devient le Web.",
        impact: "Rend Internet accessible au grand public et transforme l'accès à l'information." },
      { art: "phone", name: "iPhone", date: "janvier 2007 (présentation)", inventors: "Apple",
        fact: "Apple présente l'iPhone, un téléphone à écran tactile qui popularise le smartphone moderne.",
        impact: "Le smartphone devient un outil du quotidien : communication, information, services." },
    ],
  },
  sport: {
    title: "Sport et performance",
    items: [
      { art: "torch", name: "Premiers Jeux olympiques modernes", date: "1896, Athènes", inventors: "Pierre de Coubertin et le Comité international olympique",
        fact: "Les premiers Jeux olympiques de l'ère moderne se tiennent à Athènes, deux ans après la création du CIO en 1894.",
        impact: "Le début d'une compétition internationale qui réunit aujourd'hui des athlètes du monde entier." },
      { art: "stopwatch", name: "Record du monde du 100 m", date: "16 août 2009", inventors: "Usain Bolt",
        fact: "Aux championnats du monde de Berlin, Usain Bolt court le 100 m en 9,58 secondes.",
        impact: "Une référence de la performance humaine (record à vérifier à la date de la démo)." },
      { art: "var", name: "Assistance vidéo à l'arbitrage", date: "2018 (Coupe du monde)", inventors: "FIFA et IFAB",
        fact: "La Coupe du monde de football 2018 en Russie est la première à utiliser l'assistance vidéo à l'arbitrage (VAR).",
        impact: "La vidéo entre dans les décisions d'arbitrage du sport de haut niveau." },
    ],
  },
};

// ----- Objets du musée 2046 (projections : fiction prospective, pas des faits) -----
// Chaque objet a une description complète, une lecture audio et un test adapté à l'invention.
// test.curseurs : les réglages ; test.resultat(valeurs) : le texte renvoyé par le test.
const ROOMS_2046 = {
  sport: {
    title: "Innovations sportives",
    items: [
      { art: "torch", name: "Les Jeux olympiques en apesanteur", anim: "dome", date: "2044", inventors: "Projection : le premier stade en orbite",
        fact: "Une sphère transparente amarrée à une station orbitale accueille les premières compétitions en microgravité.",
        impact: "Le sport conquiert l'espace tout entier et offre un spectacle d'une beauté hypnotique.",
        texte: `Nous sommes en 2044 et le sport vient de quitter la gravité terrestre. À quatre cents kilomètres au-dessus de nos têtes, une sphère transparente géante amarrée à une station orbitale accueille les premières compétitions sportives en microgravité.\n\nDans ce dôme baigné par la lumière bleue de la Terre, des athlètes évoluent dans les trois dimensions, rebondissant d'une paroi souple à l'autre. Le ballon flotte, les trajectoires s'incurvent et chaque mouvement devient un vol maîtrisé.\n\nLe sport ne se joue plus seulement sur un terrain : il conquiert l'espace tout entier.`,
        test: { titre: "Régler le dôme", curseurs: [
          { id: "g", nom: "Gravité artificielle du dôme", min: 0, max: 100, val: 20, unite: "%" },
          { id: "p", nom: "Souplesse des parois", min: 0, max: 100, val: 60, unite: "%" }],
          resultat: (v) => { const s = (100 - v.g) * 0.5 + v.p * 0.5; return s < 35 ? "Les athlètes retombent vite : le spectacle reste au sol." : s < 70 ? "Les trajectoires s'incurvent : un ballet encore sage." : "Chorégraphies aériennes complètes : le dôme s'anime."; } } },
      { art: "stopwatch", name: "Les exosquelettes « Titans »", anim: "exo", date: "2037", inventors: "Projection : discipline d'athlétisme assistée",
        fact: "Des exosquelettes légers démultiplient la puissance du corps humain tout en répondant aux impulsions nerveuses.",
        impact: "Des records jugés éternels tombent les uns après les autres.",
        texte: `Nous sommes en 2037 et une nouvelle discipline électrise les stades du monde entier : les courses et sauts assistés par exosquelettes légers. Moulés comme une armure souple en fibre de carbone et muscles artificiels, ils démultiplient la puissance du corps humain tout en répondant aux impulsions nerveuses de l'athlète.\n\nSur la piste, les coureurs franchissent des haies de quatre mètres de haut et bondissent sur plus de vingt mètres dans un silence presque félin. Ce n'est plus la machine qui remplace l'humain, mais l'alliance entre l'instinct du sportif et la précision mécanique.\n\nDes records jugés éternels tombent les uns après les autres.`,
        test: { titre: "Régler l'assistance", curseurs: [
          { id: "a", nom: "Puissance de l'assistance", min: 0, max: 100, val: 50, unite: "%" },
          { id: "r", nom: "Réactivité aux impulsions", min: 0, max: 100, val: 60, unite: "%" }],
          resultat: (v) => { const s = (v.a + v.r) / 2; return s < 40 ? "Assistance trop faible : la haie reste une haie." : s < 75 ? "Un saut de vingt mètres devient possible : prometteur." : "Vol au-dessus de la haie : record jugé éternel."; } } },
      { art: "", name: "La vague parfaite à la demande", anim: "vague", date: "2035", inventors: "Projection : lagons à vagues programmables",
        fact: "Des lagons alimentés à l'énergie solaire sculptent en continu des vagues tubulaires grâce à un fond marin articulé.",
        impact: "Le rêve de glisser sur la vague parfaite devient accessible partout, à toute heure.",
        texte: `Nous sommes en 2035 et les plus grandes compétitions de surf n'attendent plus la houle au milieu de l'océan. Au cœur des villes et même aux portes du désert, d'immenses lagons alimentés à l'énergie solaire sculptent en continu des vagues tubulaires de quatre mètres grâce à un fond marin articulé intelligent.\n\nChaque surfeur peut programmer la forme, la vitesse et la creuse de sa vague avant de s'élancer. Des jeunes venus de régions sans littoral décrochent désormais les titres mondiaux.\n\nLe rêve de glisser sur la vague parfaite devient accessible partout sur la planète.`,
        test: { titre: "Programmer la vague", curseurs: [
          { id: "h", nom: "Hauteur de la vague", min: 1, max: 4, val: 2, unite: "m" },
          { id: "c", nom: "Creuse de la vague", min: 0, max: 100, val: 50, unite: "%" }],
          resultat: (v) => { const s = v.h / 4 * 50 + v.c * 0.5; return s < 40 ? "Vague plate : idéale pour débuter." : s < 75 ? "Tube bien formé : figures aériennes possibles." : "Vague trop creuse : réservée aux experts."; } } },
    ],
  },
  medecine: {
    title: "Santé et médecine",
    items: [
      { art: "vial", name: "La cryogénisation en 2045", anim: "cryo", date: "2045", inventors: "Projection : une technologie devenue courante",
        fact: "Les techniques de conservation sont plus efficaces, et des chercheurs travaillent à réparer les cellules endommagées.",
        impact: "Une seconde chance qui bouleverse notre rapport à la mort. Fiction : personne ne sait encore réanimer un humain cryogénisé.",
        texte: `Nous sommes en 2045 et la cryogénisation a énormément évolué. Ce qui était autrefois une expérience réservée à quelques centaines de personnes est aujourd'hui une technologie beaucoup plus connue et développée.\n\nLes chercheurs travaillent également sur des méthodes permettant de réparer les cellules endommagées par la congélation. Même si personne ne sait encore réanimer un être humain cryogénisé, les premiers résultats sont encourageants.\n\nDans les prochaines décennies, nous pourrions assister aux premières tentatives de réanimation humaine. Fiction prospective : rien de tel n'est possible aujourd'hui.`,
        test: { titre: "Régler la conservation", curseurs: [
          { id: "t", nom: "Température de conservation", min: -196, max: -100, val: -196, unite: "°C" },
          { id: "d", nom: "Années avant une éventuelle réparation", min: 1, max: 50, val: 10, unite: "ans" }],
          resultat: (v) => v.t <= -190 && v.d <= 20 ? "Conditions les plus favorables de la fiction. Réanimation toujours inconnue." : v.t > -190 ? "Trop chaud : les cellules se dégradent avant toute réparation." : "Conservation stable, mais la réparation prendrait trop de temps." } },
      { art: "", name: "Des microrobots qui soignent de l'intérieur", anim: "micro", date: "2034", inventors: "Projection : explorateurs biodégradables",
        fact: "De minuscules robots biodégradables rejoignent la zone à soigner, puis disparaissent sans laisser de trace.",
        impact: "Les longues convalescences deviennent l'exception.",
        texte: `Nous sommes en 2034 et la médecine agit au cœur même du corps avec une précision incroyable. Minuscules et biodégradables, ces explorateurs microscopiques rejoignent la zone à soigner puis disparaissent naturellement sans laisser de trace.\n\nLes longues convalescences et les interventions lourdes deviennent l'exception pour de nombreuses situations. Le corps retrouve son équilibre en douceur.\n\nUne médecine fine et rassurante, taillée à la mesure de la vie.`,
        test: { titre: "Doser les microrobots", curseurs: [
          { id: "n", nom: "Nombre de microrobots", min: 1, max: 100, val: 40, unite: "" },
          { id: "v", nom: "Durée avant dégradation", min: 1, max: 10, val: 5, unite: "jours" }],
          resultat: (v) => v.n < 20 ? "Trop peu d'explorateurs : la zone reste inatteinte." : v.v < 3 ? "Ils disparaissent avant la fin du soin." : "Soin complet, puis disparition naturelle." } },
      { art: "", name: "Des organes créés à partir de ses propres cellules", anim: "culture", date: "2039", inventors: "Projection : culture de tissus sur mesure",
        fact: "À partir de quelques cellules du patient, des tissus vivants prennent forme en laboratoire pour remplacer un organe fatigué.",
        impact: "Le corps reconnaît ce qui est né de lui, sans rejet.",
        texte: `Nous sommes en 2039 et l'attente d'une greffe n'est plus une épreuve interminable. À partir de quelques cellules du patient, des tissus vivants prennent forme en laboratoire pour remplacer un organe fatigué.\n\nLe corps reconnaît immédiatement ce qui est né de lui, sans rejet ni lourdeur excessive. C'est une renaissance intime qui redonne du temps et de la sérénité à des milliers de familles.\n\nLa science rejoint ici l'art le plus précieux : prolonger les instants partagés.`,
        test: { titre: "Lancer la culture", curseurs: [
          { id: "c", nom: "Cellules prélevées", min: 1, max: 100, val: 50, unite: "%" },
          { id: "s", nom: "Temps de culture", min: 1, max: 12, val: 6, unite: "semaines" }],
          resultat: (v) => v.s < 3 ? "Tissu trop jeune : il ne tient pas." : v.c >= 50 && v.s <= 8 ? "Organe prêt à être greffé." : "Culture trop longue : le tissu vieillit." } },
    ],
  },
  climat: {
    title: "Écologie et climat",
    items: [
      { art: "globe", name: "Des villes qui respirent à nouveau", anim: "facade", date: "2032", inventors: "Projection : façades à micro-algues",
        fact: "Des façades couvertes de micro-algues vivantes capturent le carbone et libèrent un air plus frais.",
        impact: "Les grands axes bruyants laissent place à des boulevards apaisés.",
        texte: `Nous sommes en 2032 et marcher en plein centre-ville n'a plus le goût des gaz d'échappement. Des façades recouvertes de micro-algues vivantes capturent le carbone et libèrent un air frais, comme au cœur d'une forêt.\n\nCe qui relevait autrefois du rêve d'architecte est devenu un réflexe urbain. Les grands axes bruyants et étouffants laissent place à des boulevards apaisés, où la nature reprend sa respiration.\n\nChaque rue devient une promesse : celle d'un climat qui s'apaise.`,
        test: { titre: "Végétaliser la façade", curseurs: [
          { id: "s", nom: "Surface de façade végétalisée", min: 0, max: 100, val: 30, unite: "%" },
          { id: "d", nom: "Densité de micro-algues", min: 1, max: 10, val: 5, unite: "" }],
          resultat: (v) => { const s = v.s * v.d / 10; return s < 20 ? "Air à peine modifié." : s < 50 ? "Rue plus respirable." : "Air frais : boulevard apaisé."; } } },
      { art: "", name: "Des récifs coralliens qui repoussent", anim: "recif", date: "2031", inventors: "Projection : structures imprimées en 3D",
        fact: "Des structures imprimées en 3D accueillent des coraux choisis pour résister aux eaux plus chaudes.",
        impact: "L'océan retrouve peu à peu son murmure vivant.",
        texte: `Nous sommes en 2031 et les fonds marins retrouvent leurs couleurs. Des structures imprimées en 3D accueillent des coraux sélectionnés pour résister aux eaux plus chaudes.\n\nAutour de ces nouveaux abris, les poissons reviennent par bancs entiers et les vagues se calment avant d'atteindre les plages. L'océan retrouve peu à peu son murmure vivant.\n\nC'est la preuve que la mer sait guérir lorsqu'on lui tend la main.`,
        test: { titre: "Installer le récif", curseurs: [
          { id: "t", nom: "Température de l'eau", min: 22, max: 32, val: 26, unite: "°C" },
          { id: "s", nom: "Structures imprimées", min: 0, max: 100, val: 40, unite: "" }],
          resultat: (v) => v.t > 29 && v.s < 60 ? "Les coraux peinent : ajoutez des structures." : v.t <= 29 && v.s >= 60 ? "Les poissons reviennent par bancs." : "Récif en formation." } },
      { art: "", name: "Un grand mur vert qui fait fleurir le désert", anim: "mur", date: "2042", inventors: "Projection : graines protégées et retenues d'eau",
        fact: "Grâce à des graines protégées et des retenues d'eau, la végétation gagne du terrain chaque année.",
        impact: "Un horizon d'arbres qui redonne de l'espoir à des générations entières.",
        texte: `Nous sommes en 2042 et là où le vent ne soulevait que du sable, des arbres poussent désormais à perte de vue. Grâce à des graines protégées et des retenues d'eau ingénieuses, la végétation gagne du terrain chaque année.\n\nLes villages retrouvent de l'ombre, des récoltes et une fraîcheur inespérée. La terre assoiffée se souvient comment reverdir.\n\nUn horizon d'arbres qui redonne de l'espoir à des générations entières.`,
        test: { titre: "Planter le mur vert", curseurs: [
          { id: "s", nom: "Surface plantée", min: 1, max: 500, val: 100, unite: "km²" },
          { id: "r", nom: "Retenues d'eau", min: 0, max: 100, val: 40, unite: "%" }],
          resultat: (v) => { const s = v.s / 5 + v.r * 0.5; return s < 60 ? "Quelques oasis." : s < 120 ? "Une ombre pour les villages." : "Un horizon d'arbres."; } } },
    ],
  },
  espace: {
    title: "Exploration spatiale",
    items: [
      { art: "lander", name: "Sélène-Sud : le premier village sur la Lune", anim: "selene", date: "2036", inventors: "Projection : dôme bâti avec la poussière lunaire",
        fact: "Des équipages venus de dizaines de pays vivent et travaillent ensemble au pôle Sud lunaire.",
        impact: "L'espace devient un terrain d'union plutôt que de conquête.",
        texte: `Nous sommes en 2036 et la Lune n'est plus seulement un décor argenté dans le ciel. Au pôle Sud lunaire, des équipages venus de dizaines de pays vivent et travaillent ensemble dans un dôme bâti avec la poussière même du sol lunaire.\n\nL'eau extraite de la glace alimente les cultures et l'oxygène, tandis que les rayons du soleil éclairent sans relâche les stations.\n\nEn regardant là-haut, l'humanité découvre que l'espace peut devenir un terrain d'union plutôt que de conquête.`,
        test: { titre: "Organiser le dôme", curseurs: [
          { id: "e", nom: "Nombre d'équipiers", min: 4, max: 200, val: 40, unite: "" },
          { id: "g", nom: "Eau produite à partir de la glace", min: 0, max: 100, val: 50, unite: "%" }],
          resultat: (v) => v.g < 40 ? "Les cultures manquent d'eau." : v.e < 20 ? "Le dôme est trop petit pour vivre longtemps." : "Village autonome, prêt pour une mission de longue durée." } },
      { art: "rover", name: "Faire pousser des plantes fraîches sur Mars", anim: "serre", date: "2044", inventors: "Projection : serre martienne",
        fact: "Dans un sol apprivoisé et sous une lumière douce, des légumes poussent sous un dôme rougeâtre.",
        impact: "L'aventure spatiale prend des couleurs d'agriculture et de patience.",
        texte: `Nous sommes en 2044 et une petite tige verte perce sous un dôme rougeâtre, à des millions de kilomètres de la Terre. Dans un sol apprivoisé et baigné d'une lumière douce, des légumes poussent loin de tout.\n\nVoir du vert là où il n'y avait que de la poussière émeut profondément l'équipage. C'est un morceau de Terre qui s'éveille sur un autre monde.\n\nL'aventure spatiale prend alors des couleurs d'agriculture et de patience.`,
        test: { titre: "Régler la serre", curseurs: [
          { id: "l", nom: "Éclairage", min: 4, max: 18, val: 12, unite: "h/jour" },
          { id: "a", nom: "Arrosage", min: 1, max: 50, val: 20, unite: "L/semaine" }],
          resultat: (v) => v.l < 8 ? "Pas assez de lumière : la tige ne pousse pas." : v.a < 8 ? "Sol trop sec : la récolte échoue." : "Première récolte fraîche sur Mars." } },
      { art: "sputnik", name: "Un ascenseur spatial pour rejoindre l'orbite", anim: "ascenseur", date: "2046", inventors: "Projection : câble relié à l'orbite",
        fact: "Un câble d'une résistance exceptionnelle relie la Terre à l'altitude orbitale, et des nacelles y montent calmement.",
        impact: "Un pont audacieux tendu entre notre planète et l'infini.",
        texte: `Nous sommes en 2046 et un câble d'une résistance incroyable relie la Terre à l'altitude orbitale. Des nacelles montent calmement, sans le fracas des fusées.\n\nEnvoyer du matériel scientifique devient plus simple, plus calme et plus régulier. Le voyage vers les étoiles ressemble presque à une traversée.\n\nUn pont audacieux tendu entre notre planète et l'infini.`,
        test: { titre: "Régler la nacelle", curseurs: [
          { id: "c", nom: "Résistance du câble", min: 10, max: 100, val: 60, unite: "t" },
          { id: "v", nom: "Vitesse de la nacelle", min: 50, max: 400, val: 200, unite: "km/h" }],
          resultat: (v) => v.c < 40 ? "Le câble casse sous son propre poids." : v.v > 300 ? "Trop rapide : la nacelle vibre." : "Traversée calme vers l'orbite." } },
    ],
  },
};
Object.assign(ROOMS, ROOMS_2046);
const ACTIVE_ROOMS_2046 = ["sport", "medecine", "climat", "espace"];

const LEGEND = { id: "hall", title: "Salle légendaire (Hall of Fame)" };
const REWARD_CARD = 1;
const REWARD_ROOM = 5;
const UNLOCK_RATIO = 0.5;      // Hall of Fame à 50 % des salles
const SAVE_KEY = "museum2046.prototype";

// Le plan d'équipe prévoit un croupier réduit à ses mains.
// false = revenir à cette version (mains seules).
const CROUPIER_COMPLET = true;

// Respecte le réglage système « réduire les animations »
const REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Photos fournies (js/photos.js) : mettre false pour une version sans images
const PHOTOS = true;

// Mur de la Nuit de l'Info (hall des défis). Données issues de la fiche fournie par l'équipe,
// recoupées avec la page officielle de l'édition 2025 (nuitdelinfo.com/archives/2025) pour les défis.
// Les projets nationaux sont une sélection éditoriale : titres et années à vérifier avant diffusion.
const NUIT_INFO = {
  titre: "Nuit de l'Info : classements historiques",
  sous: "Sélection éditoriale, pas un palmarès officiel",
  projets: [
    { nom: "L'océan comme corps humain", annee: 2024, resume: "Transformer un océan en organisme vivant : circulation, respiration, pollution et écosystème." },
    { nom: "Le vrai du faux climatique", annee: 2023, resume: "Une plateforme interactive pour vérifier des affirmations sur le climat et lutter contre la désinformation." },
    { nom: "SexInfo, la prévention par le jeu", annee: 2022, resume: "Prévention par des quiz, des mini-jeux et des parcours pédagogiques sur la santé sexuelle." },
    { nom: "L'informatique à l'aide de l'histoire des sauvetages en mer", annee: 2021, resume: "Exploiter les données historiques des sauvetages maritimes pour cartographier les interventions." },
    { nom: "Suivre l'activité des surfeurs et l'exposition à leur milieu", annee: 2020, resume: "Suivi des activités nautiques avec météo, conditions océaniques et visualisation des risques." },
    { nom: "Augmenter le pouvoir d'agir des étudiants en situation de précarité", annee: 2019, resume: "Recenser les aides et ressources disponibles pour les étudiants : alimentation, logement, santé, finances." },
    { nom: "L'assistance numérique d'un explorateur en conditions extrêmes", annee: 2018, resume: "Un assistant numérique pour une personne isolée : orientation, météo, ressources, alertes, hors connexion." },
    { nom: "En route pour la fête !", annee: 2017, resume: "Une application pour découvrir des événements, organiser ses sorties et faciliter les déplacements." },
    { nom: "Venir en aide aux réfugiés", annee: 2016, resume: "Une plateforme qui met en relation les personnes qui ont besoin d'aide et les associations ou bénévoles." },
    { nom: "Urgences et Réseaux Sociaux", annee: 2015, resume: "Centraliser les signalements publiés sur les réseaux sociaux pour faciliter la gestion des urgences." },
  ],
  // Défis 2025 retrouvés sur la page officielle, avec le nombre d'équipes indiqué par le site
  defis: [
    { nom: "En trois dimensions", equipes: 106, resume: "Utiliser Three.js pour intégrer de véritables éléments 3D dans une application web." },
    { nom: "CVE Explorer", equipes: 40, resume: "Un tableau de bord de cybersécurité qui représente graphiquement les vulnérabilités (CVE)." },
    { nom: "Hair'gonomie", equipes: 63, resume: "Repenser l'ergonomie d'une interface en cassant les conventions tout en gardant une expérience cohérente." },
    { nom: "Hidden Snake", equipes: 339, resume: "Intégrer discrètement un jeu Snake dans un site web, avec un accès caché." },
    { nom: "On veut du gros pixel !", equipes: 198, resume: "Ajouter un univers rétro à une production web : pixel art, animations et mécaniques de jeu." },
    { nom: "Green it ! (IT)", equipes: 27, resume: "Concevoir une application écoresponsable : performances, poids des ressources et impact environnemental." },
  ],
  defiNational: { annee: 2025, equipes: 903 },
};
