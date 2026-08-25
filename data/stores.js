// =========================================================================
// MAGASINS
// Architecture pensée pour ajouter facilement un nouveau magasin :
// il suffit d'ajouter un objet dans ce tableau.
// priceMultiplier : ajuste le prix estimé des ingrédients selon l'enseigne
// excludeFresh    : certaines enseignes discount ont un rayon frais limité
// =========================================================================

export const STORES = [
  {
    id: "marjane",
    name: "Marjane",
    icon: "🛒",
    description: "Grande distribution généraliste",
    priceMultiplier: 1.0,
    excludeFresh: false,
  },
  {
    id: "carrefour",
    name: "Carrefour",
    icon: "🛍️",
    description: "Hypermarché, large choix",
    priceMultiplier: 1.05,
    excludeFresh: false,
  },
  {
    id: "aswak",
    name: "Aswak Assalam",
    icon: "🏬",
    description: "Supermarché de proximité",
    priceMultiplier: 0.98,
    excludeFresh: false,
  },
  {
    id: "bim",
    name: "BIM",
    icon: "📦",
    description: "Discount, choix restreint",
    priceMultiplier: 0.85,
    excludeFresh: true,
  },
  {
    id: "atacadao",
    name: "Atacadao",
    icon: "🏷️",
    description: "Prix bas, grands volumes",
    priceMultiplier: 0.9,
    excludeFresh: false,
  },
];

export const STORES_BY_ID = Object.fromEntries(STORES.map(s => [s.id, s]));
