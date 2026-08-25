// =========================================================================
// BASE DE DONNÉES DES RECETTES
// -------------------------------------------------------------------------
// baseServings : quantités données pour ce nombre de personnes (mise à
//                l'échelle linéaire ensuite par le générateur)
// equipment    : équipements REQUIS parmi
//                plaque, four, airfryer, grill, mijoteuse, microondes,
//                blender, ricecooker, robot  (tableau vide = aucun requis)
// styles       : rapide (calculé dynamiquement selon timeMin), proteine,
//                healthy, familial, gourmand, monde, economique, marocain
// Les indicateurs diététiques (végétarien, vegan, sans gluten, sans
// lactose, allergènes) sont calculés automatiquement à partir des
// ingrédients par generator.js — ils ne sont jamais saisis manuellement,
// afin de garantir la cohérence avec la base d'ingrédients.
// =========================================================================

export const RECIPES = [
  // ================================================================ PETIT-DÉJEUNER
  {
    id: "bf_omelette_legumes", name: "Omelette aux légumes", emoji: "🍳",
    mealType: "breakfast", equipment: ["plaque"], baseServings: 4, timeMin: 15,
    styles: ["proteine", "healthy", "familial"],
    ingredients: [
      { id: "oeuf", qty: 8 }, { id: "tomates", qty: 200 }, { id: "poivron", qty: 1 },
      { id: "huile_olive", qty: 15 }, { id: "sel", qty: 3 }, { id: "epices", qty: 2 }, { id: "pain", qty: 4 },
    ],
    steps: [
      "Émincer les tomates et le poivron.",
      "Battre les œufs avec le sel et les épices.",
      "Faire revenir les légumes 5 min dans l'huile chaude.",
      "Ajouter les œufs battus et cuire à feu doux jusqu'à prise.",
      "Servir chaud avec le pain.",
    ],
  },
  {
    id: "bf_porridge_banane", name: "Porridge avoine & banane", emoji: "🥣",
    mealType: "breakfast", equipment: ["plaque"], baseServings: 4, timeMin: 10,
    styles: ["healthy"],
    ingredients: [
      { id: "flocons_avoine", qty: 320 }, { id: "lait", qty: 600 }, { id: "banane", qty: 4 }, { id: "miel", qty: 40 },
    ],
    steps: [
      "Faire chauffer le lait dans une casserole.",
      "Ajouter les flocons d'avoine et cuire 5 min en remuant.",
      "Répartir dans des bols, ajouter la banane tranchée.",
      "Napper d'un filet de miel avant de servir.",
    ],
  },
  {
    id: "bf_pain_fromage_fruits", name: "Pain, fromage frais et fruits", emoji: "🍞",
    mealType: "breakfast", equipment: [], baseServings: 4, timeMin: 5,
    styles: ["economique", "familial"],
    ingredients: [
      { id: "pain", qty: 4 }, { id: "fromage_frais", qty: 4 }, { id: "confiture", qty: 100 }, { id: "orange", qty: 4 },
    ],
    steps: [
      "Trancher le pain.",
      "Tartiner de fromage frais ou de confiture selon les goûts.",
      "Servir accompagné d'une orange.",
    ],
  },
  {
    id: "bf_smoothie_bowl", name: "Smoothie bowl banane & amandes", emoji: "🍌",
    mealType: "breakfast", equipment: ["blender"], baseServings: 4, timeMin: 10,
    styles: ["healthy", "gourmand"],
    ingredients: [
      { id: "banane", qty: 4 }, { id: "lait_amande", qty: 400 }, { id: "amandes", qty: 40 }, { id: "dattes", qty: 60 },
    ],
    steps: [
      "Mixer les bananes avec le lait d'amande jusqu'à obtenir une texture lisse.",
      "Verser dans des bols.",
      "Parsemer d'amandes concassées et de dattes coupées en morceaux.",
    ],
  },
  {
    id: "bf_baghrir", name: "Crêpes marocaines (baghrir simplifié)", emoji: "🥞",
    mealType: "breakfast", equipment: ["plaque"], baseServings: 4, timeMin: 25,
    styles: ["marocain", "familial", "gourmand"],
    ingredients: [
      { id: "semoule_couscous", qty: 300 }, { id: "lait", qty: 400 }, { id: "oeuf", qty: 4 },
      { id: "sucre", qty: 30 }, { id: "huile_tournesol", qty: 20 }, { id: "miel", qty: 40 },
    ],
    steps: [
      "Mélanger la semoule, le lait, les œufs et le sucre pour obtenir une pâte fluide.",
      "Laisser reposer 15 min.",
      "Cuire des petites crêpes à la poêle huilée, d'un seul côté.",
      "Servir tièdes, arrosées de miel.",
    ],
  },
  {
    id: "bf_yaourt_granola", name: "Yaourt, granola maison et miel", emoji: "🥣",
    mealType: "breakfast", equipment: [], baseServings: 4, timeMin: 8,
    styles: ["healthy", "proteine"],
    ingredients: [
      { id: "yaourt_nature", qty: 4 }, { id: "flocons_avoine", qty: 200 }, { id: "amandes", qty: 60 }, { id: "miel", qty: 50 },
    ],
    steps: [
      "Verser le yaourt dans des bols.",
      "Ajouter les flocons d'avoine et les amandes concassées.",
      "Terminer avec un filet de miel.",
    ],
  },
  {
    id: "bf_oeufs_brouilles", name: "Œufs brouillés, épinards et pain", emoji: "🍳",
    mealType: "breakfast", equipment: ["plaque"], baseServings: 4, timeMin: 12,
    styles: ["proteine", "healthy"],
    ingredients: [
      { id: "oeuf", qty: 8 }, { id: "beurre", qty: 20 }, { id: "pain", qty: 4 }, { id: "epinards", qty: 100 },
    ],
    steps: [
      "Faire tomber les épinards 2 min dans le beurre chaud.",
      "Ajouter les œufs battus et cuire à feu doux en remuant.",
      "Servir aussitôt avec le pain.",
    ],
  },
  {
    id: "bf_tartines_beurre_miel", name: "Tartines beurre et miel", emoji: "🍯",
    mealType: "breakfast", equipment: [], baseServings: 4, timeMin: 5,
    styles: ["economique", "gourmand"],
    ingredients: [
      { id: "pain", qty: 4 }, { id: "beurre", qty: 60 }, { id: "miel", qty: 80 },
    ],
    steps: [
      "Trancher le pain.",
      "Tartiner de beurre puis de miel.",
    ],
  },
  {
    id: "bf_bowl_fromage_fruits_secs", name: "Bowl fromage blanc, dattes et noix", emoji: "🥣",
    mealType: "breakfast", equipment: [], baseServings: 4, timeMin: 8,
    styles: ["healthy", "gourmand", "proteine"],
    ingredients: [
      { id: "yaourt_nature", qty: 8 }, { id: "dattes", qty: 120 }, { id: "noix", qty: 60 }, { id: "orange", qty: 4 },
    ],
    steps: [
      "Répartir le yaourt dans des bols.",
      "Ajouter les dattes dénoyautées et les cerneaux de noix.",
      "Accompagner d'un quartier d'orange.",
    ],
  },
  {
    id: "bf_sandwich_thon", name: "Sandwich thon du matin", emoji: "🥪",
    mealType: "breakfast", equipment: [], baseServings: 4, timeMin: 10,
    styles: ["rapide", "proteine", "economique"],
    ingredients: [
      { id: "pain", qty: 4 }, { id: "thon_boite", qty: 4 }, { id: "tomates", qty: 150 },
      { id: "laitue", qty: 1 }, { id: "huile_olive", qty: 10 },
    ],
    steps: [
      "Ouvrir le pain en deux.",
      "Garnir de thon égoutté, tomates et laitue.",
      "Arroser d'un filet d'huile d'olive.",
    ],
  },
  {
    id: "bf_tartines_pate_tartiner", name: "Tartines pâte à tartiner et banane", emoji: "🍫",
    mealType: "breakfast", equipment: [], baseServings: 4, timeMin: 5,
    styles: ["rapide", "gourmand"],
    ingredients: [
      { id: "pain", qty: 4 }, { id: "pate_a_tartiner", qty: 80 }, { id: "banane", qty: 4 },
    ],
    steps: [
      "Tartiner le pain de pâte à tartiner.",
      "Accompagner d'une banane.",
    ],
  },

  // ================================================================ PLATS PRINCIPAUX
  {
    id: "mn_tajine_poulet_olives", name: "Tajine de poulet, olives et citron confit", emoji: "🍗",
    mealType: "main", equipment: ["plaque"], baseServings: 4, timeMin: 55,
    styles: ["marocain", "familial", "gourmand"],
    ingredients: [
      { id: "poulet", qty: 700 }, { id: "oignon", qty: 2 }, { id: "citron", qty: 1 }, { id: "olives", qty: 80 },
      { id: "huile_olive", qty: 30 }, { id: "epices", qty: 8 }, { id: "sel", qty: 4 }, { id: "pain", qty: 4 },
    ],
    steps: [
      "Faire revenir l'oignon émincé dans l'huile.",
      "Ajouter le poulet et les épices, saisir quelques minutes.",
      "Couvrir d'eau et laisser mijoter 35 min à couvert.",
      "Ajouter les olives et le citron confit, laisser réduire 10 min.",
      "Servir avec le pain.",
    ],
  },
  {
    id: "mn_couscous_poulet", name: "Couscous marocain au poulet et légumes", emoji: "🍲",
    mealType: "main", equipment: ["plaque"], baseServings: 4, timeMin: 60,
    styles: ["marocain", "familial", "healthy"],
    ingredients: [
      { id: "semoule_couscous", qty: 400 }, { id: "poulet", qty: 600 }, { id: "carotte", qty: 300 },
      { id: "courgette", qty: 300 }, { id: "pois_chiches", qty: 200 }, { id: "oignon", qty: 2 },
      { id: "huile_olive", qty: 25 }, { id: "epices", qty: 8 },
    ],
    steps: [
      "Faire revenir le poulet et l'oignon dans l'huile chaude.",
      "Ajouter les épices, couvrir d'eau et mijoter 25 min.",
      "Ajouter carottes, courgettes et pois chiches, cuire 20 min de plus.",
      "Pendant ce temps, réhydrater la semoule à la vapeur.",
      "Dresser la semoule surmontée du poulet et des légumes.",
    ],
  },
  {
    id: "mn_kefta_grillee", name: "Kefta grillée, salade et pain", emoji: "🍢",
    mealType: "main", equipment: ["grill"], baseServings: 4, timeMin: 30,
    styles: ["marocain", "proteine"],
    ingredients: [
      { id: "viande_hachee", qty: 600 }, { id: "oignon", qty: 2 }, { id: "persil_coriandre", qty: 1 },
      { id: "epices", qty: 6 }, { id: "pain", qty: 4 }, { id: "tomates", qty: 200 }, { id: "concombre", qty: 2 },
    ],
    steps: [
      "Mélanger la viande hachée avec l'oignon râpé, le persil et les épices.",
      "Façonner des brochettes de kefta.",
      "Griller 10-12 min en retournant régulièrement.",
      "Servir avec la salade de tomates et concombre, et le pain.",
    ],
  },
  {
    id: "mn_poulet_roti_four", name: "Poulet rôti au four et pommes de terre", emoji: "🍗",
    mealType: "main", equipment: ["four"], baseServings: 4, timeMin: 55,
    styles: ["familial", "gourmand"],
    ingredients: [
      { id: "poulet", qty: 800 }, { id: "pomme_de_terre", qty: 600 }, { id: "ail", qty: 4 },
      { id: "huile_olive", qty: 25 }, { id: "epices", qty: 8 },
    ],
    steps: [
      "Frotter le poulet d'huile, d'ail écrasé et d'épices.",
      "Disposer les pommes de terre coupées autour.",
      "Enfourner 45 min à 200°C en arrosant à mi-cuisson.",
    ],
  },
  {
    id: "mn_poisson_four_legumes", name: "Poisson blanc au four, légumes rôtis", emoji: "🐟",
    mealType: "main", equipment: ["four"], baseServings: 4, timeMin: 35,
    styles: ["healthy", "monde"],
    ingredients: [
      { id: "poisson_blanc", qty: 600 }, { id: "courgette", qty: 300 }, { id: "poivron", qty: 2 },
      { id: "citron", qty: 1 }, { id: "huile_olive", qty: 20 }, { id: "epices", qty: 5 },
    ],
    steps: [
      "Disposer le poisson et les légumes dans un plat.",
      "Arroser d'huile d'olive, de jus de citron et d'épices.",
      "Enfourner 25 min à 200°C.",
    ],
  },
  {
    id: "mn_crevettes_ail_riz", name: "Crevettes sautées à l'ail et riz", emoji: "🍤",
    mealType: "main", equipment: ["plaque"], baseServings: 4, timeMin: 25,
    styles: ["rapide", "gourmand", "monde"],
    ingredients: [
      { id: "crevettes", qty: 500 }, { id: "riz", qty: 300 }, { id: "ail", qty: 4 },
      { id: "huile_olive", qty: 20 }, { id: "persil_coriandre", qty: 1 }, { id: "citron", qty: 1 },
    ],
    steps: [
      "Cuire le riz dans l'eau bouillante salée.",
      "Faire revenir l'ail dans l'huile, ajouter les crevettes 4-5 min.",
      "Ajouter persil et jus de citron.",
      "Servir sur le riz.",
    ],
  },
  {
    id: "mn_pates_bolognaise", name: "Pâtes bolognaise", emoji: "🍝",
    mealType: "main", equipment: ["plaque"], baseServings: 4, timeMin: 35,
    styles: ["familial", "gourmand", "monde"],
    ingredients: [
      { id: "pates", qty: 400 }, { id: "viande_hachee", qty: 500 }, { id: "tomates", qty: 500 },
      { id: "oignon", qty: 1 }, { id: "ail", qty: 2 }, { id: "huile_olive", qty: 15 }, { id: "epices", qty: 5 },
    ],
    steps: [
      "Faire revenir l'oignon et l'ail, ajouter la viande hachée.",
      "Ajouter les tomates concassées et les épices, mijoter 20 min.",
      "Cuire les pâtes al dente.",
      "Mélanger et servir.",
    ],
  },
  {
    id: "mn_riz_cantonais_poulet", name: "Riz cantonais simplifié au poulet", emoji: "🍚",
    mealType: "main", equipment: ["plaque"], baseServings: 4, timeMin: 25,
    styles: ["rapide", "monde", "familial"],
    ingredients: [
      { id: "riz", qty: 350 }, { id: "poulet", qty: 400 }, { id: "oeuf", qty: 2 },
      { id: "carotte", qty: 150 }, { id: "oignon", qty: 1 }, { id: "sauce_soja", qty: 30 }, { id: "huile_tournesol", qty: 15 },
    ],
    steps: [
      "Cuire le riz puis le laisser refroidir.",
      "Faire sauter le poulet coupé en dés avec l'oignon et la carotte.",
      "Pousser sur le côté, cuire l'œuf brouillé.",
      "Ajouter le riz et la sauce soja, bien mélanger et sauter 5 min.",
    ],
  },
  {
    id: "mn_curry_lentilles", name: "Curry de lentilles corail", emoji: "🍛",
    mealType: "main", equipment: ["plaque"], baseServings: 4, timeMin: 30,
    styles: ["healthy", "economique", "monde"],
    ingredients: [
      { id: "lentilles", qty: 350 }, { id: "tomates", qty: 400 }, { id: "oignon", qty: 2 },
      { id: "ail", qty: 3 }, { id: "epices", qty: 8 }, { id: "huile_tournesol", qty: 15 }, { id: "riz", qty: 300 },
    ],
    steps: [
      "Faire revenir l'oignon et l'ail dans l'huile.",
      "Ajouter les lentilles, les tomates et les épices, couvrir d'eau.",
      "Mijoter 20 min jusqu'à ce que les lentilles soient tendres.",
      "Servir avec le riz cuit à la vapeur.",
    ],
  },
  {
    id: "mn_chili_sin_carne", name: "Chili sin carne aux pois chiches", emoji: "🌶️",
    mealType: "main", equipment: ["plaque"], baseServings: 4, timeMin: 30,
    styles: ["healthy", "economique", "monde"],
    ingredients: [
      { id: "pois_chiches", qty: 300 }, { id: "tomates", qty: 400 }, { id: "poivron", qty: 1 },
      { id: "oignon", qty: 1 }, { id: "epices", qty: 6 }, { id: "riz", qty: 250 },
    ],
    steps: [
      "Faire revenir l'oignon et le poivron émincés.",
      "Ajouter les pois chiches, les tomates et les épices.",
      "Mijoter 20 min à couvert.",
      "Servir avec le riz.",
    ],
  },
  {
    id: "mn_salade_cesar_poulet", name: "Salade César simplifiée au poulet", emoji: "🥗",
    mealType: "main", equipment: ["plaque"], baseServings: 4, timeMin: 20,
    styles: ["rapide", "proteine", "healthy"],
    ingredients: [
      { id: "laitue", qty: 2 }, { id: "poulet", qty: 300 }, { id: "pain", qty: 2 },
      { id: "fromage_rape", qty: 60 }, { id: "oeuf", qty: 2 }, { id: "huile_olive", qty: 15 }, { id: "citron", qty: 1 },
    ],
    steps: [
      "Cuire le poulet à la poêle et le trancher.",
      "Faire dorer des croûtons de pain.",
      "Mélanger la laitue, le poulet, les croûtons et le fromage râpé.",
      "Assaisonner d'huile d'olive et de jus de citron, ajouter l'œuf dur en quartiers.",
    ],
  },
  {
    id: "mn_buddha_bowl_quinoa", name: "Buddha bowl quinoa et légumes", emoji: "🥙",
    mealType: "main", equipment: [], baseServings: 4, timeMin: 20,
    styles: ["healthy", "rapide"],
    ingredients: [
      { id: "quinoa", qty: 300 }, { id: "pois_chiches", qty: 200 }, { id: "carotte", qty: 200 },
      { id: "concombre", qty: 1 }, { id: "epinards", qty: 100 }, { id: "huile_olive", qty: 15 }, { id: "citron", qty: 1 },
    ],
    steps: [
      "Cuire le quinoa dans l'eau bouillante 15 min.",
      "Râper la carotte, trancher le concombre.",
      "Dresser en bol : quinoa, pois chiches, légumes et épinards.",
      "Assaisonner d'huile d'olive et de citron.",
    ],
  },
  {
    id: "mn_wrap_thon_crudites", name: "Wrap thon et crudités", emoji: "🌯",
    mealType: "main", equipment: [], baseServings: 4, timeMin: 12,
    styles: ["rapide", "economique", "proteine"],
    ingredients: [
      { id: "pain", qty: 4 }, { id: "thon_boite", qty: 4 }, { id: "laitue", qty: 1 },
      { id: "tomates", qty: 150 }, { id: "concombre", qty: 1 }, { id: "fromage_frais", qty: 4 },
    ],
    steps: [
      "Tartiner le pain ouvert de fromage frais.",
      "Garnir de thon égoutté et de crudités.",
      "Rouler ou refermer en sandwich.",
    ],
  },
  {
    id: "mn_harira", name: "Harira marocaine", emoji: "🍜",
    mealType: "main", equipment: ["plaque"], baseServings: 4, timeMin: 60,
    styles: ["marocain", "economique", "familial"],
    ingredients: [
      { id: "lentilles", qty: 200 }, { id: "pois_chiches", qty: 150 }, { id: "tomates", qty: 400 },
      { id: "viande_hachee", qty: 200 }, { id: "oignon", qty: 1 }, { id: "persil_coriandre", qty: 1 },
      { id: "epices", qty: 8 }, { id: "pates", qty: 100 },
    ],
    steps: [
      "Faire revenir la viande hachée et l'oignon.",
      "Ajouter tomates, lentilles, pois chiches et épices, couvrir d'eau.",
      "Mijoter 40 min à couvert.",
      "Ajouter les pâtes et le persil, cuire 10 min de plus.",
    ],
  },
  {
    id: "mn_tagine_kefta_oeufs", name: "Tagine de kefta aux œufs", emoji: "🍳",
    mealType: "main", equipment: ["plaque"], baseServings: 4, timeMin: 35,
    styles: ["marocain", "proteine", "familial"],
    ingredients: [
      { id: "viande_hachee", qty: 500 }, { id: "tomates", qty: 400 }, { id: "oeuf", qty: 4 },
      { id: "oignon", qty: 1 }, { id: "epices", qty: 6 }, { id: "huile_olive", qty: 20 }, { id: "pain", qty: 4 },
    ],
    steps: [
      "Façonner de petites boulettes de kefta épicées.",
      "Mijoter dans une sauce tomate-oignon 20 min.",
      "Casser les œufs sur le dessus et laisser cuire 5-8 min.",
      "Servir avec le pain.",
    ],
  },
  {
    id: "mn_sardines_grillees", name: "Sardines grillées, salade marocaine", emoji: "🐟",
    mealType: "main", equipment: ["grill"], baseServings: 4, timeMin: 25,
    styles: ["marocain", "healthy", "economique"],
    ingredients: [
      { id: "sardine_fraiche", qty: 600 }, { id: "tomates", qty: 300 }, { id: "oignon", qty: 1 },
      { id: "poivron", qty: 1 }, { id: "persil_coriandre", qty: 1 }, { id: "huile_olive", qty: 15 }, { id: "citron", qty: 1 },
    ],
    steps: [
      "Griller les sardines 3-4 min de chaque côté.",
      "Préparer une salade de tomates, oignon et poivron émincés.",
      "Assaisonner d'huile d'olive, persil et citron.",
      "Servir les sardines accompagnées de la salade.",
    ],
  },
  {
    id: "mn_poulet_airfryer_legumes", name: "Poulet à l'air fryer et légumes", emoji: "🍗",
    mealType: "main", equipment: ["airfryer"], baseServings: 4, timeMin: 30,
    styles: ["healthy", "rapide"],
    ingredients: [
      { id: "poulet", qty: 600 }, { id: "courgette", qty: 300 }, { id: "carotte", qty: 200 },
      { id: "huile_olive", qty: 15 }, { id: "epices", qty: 6 },
    ],
    steps: [
      "Assaisonner le poulet et les légumes coupés en morceaux.",
      "Cuire à l'air fryer 20 min à 190°C en secouant à mi-cuisson.",
    ],
  },
  {
    id: "mn_ragout_boeuf_mijote", name: "Ragoût de bœuf mijoté aux légumes", emoji: "🍖",
    mealType: "main", equipment: ["mijoteuse"], baseServings: 4, timeMin: 90,
    styles: ["familial", "gourmand"],
    ingredients: [
      { id: "boeuf_mijoter", qty: 600 }, { id: "pomme_de_terre", qty: 400 }, { id: "carotte", qty: 300 },
      { id: "oignon", qty: 2 }, { id: "tomates", qty: 200 }, { id: "epices", qty: 8 },
    ],
    steps: [
      "Placer tous les ingrédients dans la mijoteuse.",
      "Couvrir d'eau et cuire à feu doux pendant 3 h jusqu'à ce que la viande soit fondante.",
    ],
  },
  {
    id: "mn_omelette_fromage_salade", name: "Omelette au fromage et salade", emoji: "🍳",
    mealType: "main", equipment: ["plaque"], baseServings: 4, timeMin: 15,
    styles: ["rapide", "proteine", "economique"],
    ingredients: [
      { id: "oeuf", qty: 8 }, { id: "fromage_rape", qty: 80 }, { id: "laitue", qty: 1 },
      { id: "tomates", qty: 200 }, { id: "huile_olive", qty: 10 },
    ],
    steps: [
      "Battre les œufs avec le fromage râpé.",
      "Cuire l'omelette à la poêle.",
      "Servir avec une salade de laitue et tomates.",
    ],
  },
  {
    id: "mn_salade_grecque", name: "Salade grecque au fromage type feta", emoji: "🥗",
    mealType: "main", equipment: [], baseServings: 4, timeMin: 12,
    styles: ["healthy", "monde", "rapide"],
    ingredients: [
      { id: "tomates", qty: 300 }, { id: "concombre", qty: 2 }, { id: "poivron", qty: 1 },
      { id: "feta", qty: 150 }, { id: "olives", qty: 60 }, { id: "huile_olive", qty: 20 },
    ],
    steps: [
      "Couper les légumes en gros morceaux.",
      "Ajouter le fromage émietté et les olives.",
      "Assaisonner généreusement d'huile d'olive.",
    ],
  },
  {
    id: "mn_riz_poisson_poke", name: "Riz au poisson façon poke bowl", emoji: "🍚",
    mealType: "main", equipment: ["plaque"], baseServings: 4, timeMin: 25,
    styles: ["monde", "healthy"],
    ingredients: [
      { id: "riz", qty: 300 }, { id: "poisson_blanc", qty: 400 }, { id: "concombre", qty: 1 },
      { id: "carotte", qty: 150 }, { id: "sauce_soja", qty: 20 }, { id: "citron", qty: 1 },
    ],
    steps: [
      "Cuire le riz et le poisson séparément.",
      "Émietter le poisson cuit.",
      "Dresser en bol avec les légumes crus, arroser de sauce soja et citron.",
    ],
  },
  {
    id: "mn_tajine_legumes_pois_chiches", name: "Tajine de légumes aux pois chiches", emoji: "🥘",
    mealType: "main", equipment: ["plaque"], baseServings: 4, timeMin: 50,
    styles: ["marocain", "economique"],
    ingredients: [
      { id: "pois_chiches", qty: 300 }, { id: "carotte", qty: 300 }, { id: "courgette", qty: 300 },
      { id: "pomme_de_terre", qty: 300 }, { id: "oignon", qty: 1 }, { id: "tomates", qty: 200 },
      { id: "epices", qty: 8 }, { id: "huile_olive", qty: 15 },
    ],
    steps: [
      "Faire revenir l'oignon dans l'huile avec les épices.",
      "Ajouter tous les légumes et les pois chiches.",
      "Couvrir d'eau et mijoter 35 min à couvert.",
    ],
  },
  {
    id: "mn_dinde_grillee_semoule", name: "Dinde grillée, semoule et légumes", emoji: "🍗",
    mealType: "main", equipment: ["grill"], baseServings: 4, timeMin: 30,
    styles: ["proteine", "healthy"],
    ingredients: [
      { id: "dinde_hachee", qty: 500 }, { id: "semoule_couscous", qty: 300 }, { id: "courgette", qty: 200 },
      { id: "carotte", qty: 200 }, { id: "epices", qty: 6 }, { id: "huile_olive", qty: 15 },
    ],
    steps: [
      "Façonner des palets de dinde hachée épicée et les griller 10 min.",
      "Cuire les légumes à la vapeur.",
      "Réhydrater la semoule et dresser le tout ensemble.",
    ],
  },
  {
    id: "mn_pastilla_poulet", name: "Pastilla simplifiée au poulet", emoji: "🥧",
    mealType: "main", equipment: ["four"], baseServings: 4, timeMin: 45,
    styles: ["marocain", "gourmand", "familial"],
    ingredients: [
      { id: "poulet", qty: 500 }, { id: "oeuf", qty: 2 }, { id: "amandes", qty: 60 }, { id: "sucre", qty: 15 },
      { id: "epices", qty: 6 }, { id: "pain", qty: 4 }, { id: "beurre", qty: 30 },
    ],
    steps: [
      "Cuire et effilocher le poulet avec les épices.",
      "Lier avec l'œuf battu.",
      "Monter des couches avec le pain beurré, la garniture et les amandes concassées.",
      "Enfourner 20 min à 190°C, saupoudrer de sucre avant de servir.",
    ],
  },

  // ================================================================ COLLATIONS
  {
    id: "sn_fruits_secs_amandes", name: "Fruits secs et amandes", emoji: "🥜",
    mealType: "snack", equipment: [], baseServings: 4, timeMin: 2,
    styles: ["rapide", "healthy", "economique"],
    ingredients: [{ id: "amandes", qty: 60 }, { id: "dattes", qty: 60 }],
    steps: ["Répartir les amandes et les dattes dans de petits bols."],
  },
  {
    id: "sn_yaourt_miel", name: "Yaourt et miel", emoji: "🍯",
    mealType: "snack", equipment: [], baseServings: 4, timeMin: 2,
    styles: ["rapide", "healthy"],
    ingredients: [{ id: "yaourt_nature", qty: 4 }, { id: "miel", qty: 40 }],
    steps: ["Napper chaque yaourt d'un filet de miel."],
  },
  {
    id: "sn_houmous_crudites", name: "Houmous et crudités", emoji: "🥕",
    mealType: "snack", equipment: ["blender"], baseServings: 4, timeMin: 15,
    styles: ["healthy", "economique"],
    ingredients: [
      { id: "pois_chiches", qty: 250 }, { id: "huile_olive", qty: 20 }, { id: "ail", qty: 2 },
      { id: "citron", qty: 1 }, { id: "carotte", qty: 200 }, { id: "concombre", qty: 1 },
    ],
    steps: [
      "Mixer les pois chiches avec l'huile, l'ail et le citron jusqu'à obtenir une purée lisse.",
      "Découper carottes et concombre en bâtonnets.",
      "Servir le houmous avec les crudités.",
    ],
  },
  {
    id: "sn_smoothie_banane_amande", name: "Smoothie banane et amande", emoji: "🥤",
    mealType: "snack", equipment: ["blender"], baseServings: 4, timeMin: 8,
    styles: ["healthy", "rapide"],
    ingredients: [{ id: "banane", qty: 4 }, { id: "lait_amande", qty: 400 }, { id: "miel", qty: 20 }],
    steps: ["Mixer tous les ingrédients jusqu'à consistance lisse."],
  },
  {
    id: "sn_tartine_fromage_concombre", name: "Tartine fromage frais et concombre", emoji: "🥒",
    mealType: "snack", equipment: [], baseServings: 4, timeMin: 5,
    styles: ["rapide", "economique"],
    ingredients: [{ id: "pain", qty: 4 }, { id: "fromage_frais", qty: 4 }, { id: "concombre", qty: 1 }],
    steps: ["Tartiner le pain de fromage frais.", "Ajouter des rondelles de concombre."],
  },
  {
    id: "sn_dattes_farcies", name: "Dattes farcies aux amandes", emoji: "🌴",
    mealType: "snack", equipment: [], baseServings: 4, timeMin: 10,
    styles: ["marocain", "gourmand"],
    ingredients: [{ id: "dattes", qty: 200 }, { id: "amandes", qty: 80 }],
    steps: ["Dénoyauter les dattes.", "Farcir chaque datte d'une amande."],
  },
  {
    id: "sn_pomme_fromage", name: "Pomme et carré de fromage", emoji: "🍎",
    mealType: "snack", equipment: [], baseServings: 4, timeMin: 2,
    styles: ["rapide", "economique"],
    ingredients: [{ id: "pomme_fruit", qty: 4 }, { id: "fromage_rape", qty: 80 }],
    steps: ["Servir la pomme accompagnée du fromage."],
  },
  {
    id: "sn_pain_huile_olives", name: "Pain, huile d'olive et olives", emoji: "🫒",
    mealType: "snack", equipment: [], baseServings: 4, timeMin: 3,
    styles: ["marocain", "economique"],
    ingredients: [{ id: "pain", qty: 4 }, { id: "huile_olive", qty: 20 }, { id: "olives", qty: 100 }],
    steps: ["Tremper le pain dans l'huile d'olive.", "Servir avec les olives."],
  },
  {
    id: "sn_melange_noix_cacahuetes", name: "Mélange de noix et cacahuètes", emoji: "🥜",
    mealType: "snack", equipment: [], baseServings: 4, timeMin: 2,
    styles: ["rapide", "gourmand", "economique"],
    ingredients: [{ id: "noix", qty: 80 }, { id: "cacahuetes", qty: 80 }],
    steps: ["Mélanger les noix et les cacahuètes dans un bol."],
  },
];
