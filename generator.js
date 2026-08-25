// =========================================================================
// MOTEUR DE GÉNÉRATION DU PROGRAMME ALIMENTAIRE
// -------------------------------------------------------------------------
// Aucune recette n'est tirée au hasard "en dur" : chaque proposition est
// filtrée puis notée en fonction de TOUS les choix de l'utilisateur
// (magasin, budget, personnes, styles, restrictions, équipements).
// =========================================================================

import { INGREDIENTS_BY_ID } from "./data/ingredients.js";
import { RECIPES } from "./data/recipes.js";
import { STORES_BY_ID } from "./data/stores.js";

const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
const MEAL_SLOTS = ["breakfast", "lunch", "dinner", "snack"];
const MEAL_LABELS = { breakfast: "Petit-déjeuner", lunch: "Déjeuner", dinner: "Dîner", snack: "Collation" };
const MAX_USES_PER_WEEK = 2;

// ---------------------------------------------------------------- ENRICHISSEMENT
// Calcule, une seule fois par recette, la nutrition par personne, le prix de
// base (avant multiplicateur magasin) et les indicateurs diététiques réels,
// dérivés des ingrédients — jamais saisis à la main.
function enrichRecipe(recipe) {
  let kcal = 0, protein = 0, carbs = 0, fat = 0, priceBase = 0;
  let vegetarian = true, vegan = true;
  let hasLactose = false, hasGluten = false, hasPeanuts = false, hasEggs = false, hasNuts = false;
  let hasSugar = false, hasSalt = false, needsFresh = false;

  for (const item of recipe.ingredients) {
    const ing = INGREDIENTS_BY_ID[item.id];
    if (!ing) { console.warn("Ingrédient introuvable:", item.id); continue; }
    const qty = item.qty;

    if (ing.unit === "g") {
      kcal += (ing.kcal / 100) * qty;
      protein += (ing.protein / 100) * qty;
      carbs += (ing.carbs / 100) * qty;
      fat += (ing.fat / 100) * qty;
      priceBase += (ing.pricePerKg / 1000) * qty;
    } else {
      kcal += ing.kcal * qty;
      protein += ing.protein * qty;
      carbs += ing.carbs * qty;
      fat += ing.fat * qty;
      priceBase += ing.pricePerPiece * qty;
    }

    if (!ing.flags.vegetarian) vegetarian = false;
    if (!ing.flags.vegan) vegan = false;
    if (ing.flags.lactose) hasLactose = true;
    if (ing.flags.gluten) hasGluten = true;
    if (ing.flags.peanuts) hasPeanuts = true;
    if (ing.flags.eggs) hasEggs = true;
    if (ing.flags.nuts) hasNuts = true;
    if (ing.flags.sugar) hasSugar = true;
    if (ing.flags.salt) hasSalt = true;
    if (ing.fresh) needsFresh = true;
  }

  const base = recipe.baseServings;
  return {
    ...recipe,
    nutrition: {
      kcal: kcal / base,
      protein: protein / base,
      carbs: carbs / base,
      fat: fat / base,
    },
    pricePerPersonBase: priceBase / base,
    dietFlags: { vegetarian, vegan, hasLactose, hasGluten, hasPeanuts, hasEggs, hasNuts, hasSugar, hasSalt },
    needsFresh,
  };
}

let _enrichedCache = null;
function getEnrichedRecipes() {
  if (!_enrichedCache) _enrichedCache = RECIPES.map(enrichRecipe);
  return _enrichedCache;
}

// ---------------------------------------------------------------- FILTRES (RÈGLES DURES)
function matchesNeeds(recipe, needs) {
  const f = recipe.dietFlags;
  if (needs.includes("vegetarien") && !f.vegetarian) return false;
  if (needs.includes("vegan") && !f.vegan) return false;
  if (needs.includes("sans_lactose") && f.hasLactose) return false;
  if (needs.includes("sans_gluten") && f.hasGluten) return false;
  if (needs.includes("allergie_arachides") && f.hasPeanuts) return false;
  if (needs.includes("allergie_oeufs") && f.hasEggs) return false;
  if (needs.includes("allergie_lait") && f.hasLactose) return false;
  if (needs.includes("allergie_fruits_a_coque") && f.hasNuts) return false;
  if (needs.includes("faible_sucre") && f.hasSugar) return false;
  if (needs.includes("faible_sel") && f.hasSalt) return false;
  // "halal": la base ne contient ni porc ni alcool, toujours respecté.
  return true;
}

function matchesEquipment(recipe, equipmentSet) {
  return recipe.equipment.every(e => equipmentSet.has(e));
}

function matchesStore(recipe, store) {
  if (store && store.excludeFresh && recipe.needsFresh) return false;
  return true;
}

// ---------------------------------------------------------------- SCORE (PRÉFÉRENCES SOUPLES)
function scoreRecipe(recipe, ctx) {
  let score = 1;
  for (const style of ctx.styles) {
    if (recipe.styles.includes(style)) score += 3;
  }
  if (recipe.timeMin <= 20) score += 1;
  if (ctx.needs.includes("riche_proteines") && recipe.nutrition.protein >= 22) score += 3;
  if (ctx.styles.includes("economique")) {
    score += Math.max(0, 4 - recipe.pricePerPersonBase * ctx.priceMultiplier / 8);
  }
  return score;
}

function weightedPick(candidates, rng) {
  const total = candidates.reduce((s, c) => s + c.weight, 0);
  let r = rng() * total;
  for (const c of candidates) {
    r -= c.weight;
    if (r <= 0) return c.recipe;
  }
  return candidates[candidates.length - 1].recipe;
}

function buildPool(mealType, options, store) {
  const equipmentSet = new Set(options.equipment);
  const all = getEnrichedRecipes().filter(r => r.mealType === mealType);
  // Règle jamais assouplie : restrictions alimentaires (santé / allergies)
  let pool = all.filter(r => matchesNeeds(r, options.needs) && matchesStore(r, store));
  // Règle assouplie seulement si nécessaire : équipements disponibles
  const withEquipment = pool.filter(r => matchesEquipment(r, equipmentSet));
  let relaxedEquipment = false;
  if (withEquipment.length >= 3) {
    pool = withEquipment;
  } else if (withEquipment.length > 0) {
    // on complète avec des plats nécessitant un peu plus d'équipement pour
    // garantir de la diversité, mais on privilégie toujours ceux compatibles
    pool = withEquipment.concat(pool.filter(r => !matchesEquipment(r, equipmentSet))).slice(0, Math.max(6, withEquipment.length));
    relaxedEquipment = true;
  } else {
    relaxedEquipment = true; // aucun plat ne correspond aux équipements : on ignore cette contrainte
  }
  return { pool, relaxedEquipment };
}

function pickForSlot(pool, ctx, usageCount, excludeIds, rng) {
  let candidates = pool.filter(r => !excludeIds.has(r.id) && (usageCount.get(r.id) || 0) < MAX_USES_PER_WEEK);
  if (candidates.length === 0) {
    candidates = pool.filter(r => !excludeIds.has(r.id));
  }
  if (candidates.length === 0) candidates = pool;
  if (candidates.length === 0) return null;

  const scored = candidates
    .map(r => ({ recipe: r, score: scoreRecipe(r, ctx) - (usageCount.get(r.id) || 0) * 2.5 }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
  const minScore = Math.min(...scored.map(s => s.score));
  const weighted = scored.map(s => ({ recipe: s.recipe, weight: (s.score - minScore) + 1 }));
  return weightedPick(weighted, rng);
}

function mealFromRecipe(recipe, persons, priceMultiplier) {
  const pricePerson = recipe.pricePerPersonBase * priceMultiplier;
  return {
    recipeId: recipe.id,
    persons,
    pricePerson: pricePerson,
    priceTotal: Math.round(pricePerson * persons),
    kcal: Math.round(recipe.nutrition.kcal),
    protein: Math.round(recipe.nutrition.protein * 10) / 10,
    carbs: Math.round(recipe.nutrition.carbs * 10) / 10,
    fat: Math.round(recipe.nutrition.fat * 10) / 10,
    timeMin: recipe.timeMin,
  };
}

// ---------------------------------------------------------------- GÉNÉRATION PRINCIPALE
export function generateWeeklyPlan(options, rng = Math.random) {
  const store = STORES_BY_ID[options.storeId];
  const priceMultiplier = store ? store.priceMultiplier : 1;
  const ctx = { styles: options.styles, needs: options.needs, priceMultiplier };

  const { pool: breakfastPool, relaxedEquipment: relaxBf } = buildPool("breakfast", options, store);
  const { pool: mainPool, relaxedEquipment: relaxMain } = buildPool("main", options, store);
  const { pool: snackPool, relaxedEquipment: relaxSnack } = buildPool("snack", options, store);

  const notes = [];
  if (relaxBf || relaxMain || relaxSnack) {
    notes.push("Certains équipements sélectionnés n'étaient pas suffisants pour garantir 7 jours variés : quelques recettes proposées peuvent nécessiter un équipement supplémentaire.");
  }

  const usageCount = new Map();
  const days = [];

  for (let d = 0; d < 7; d++) {
    const excludeToday = new Set();
    const meals = {};

    const bf = pickForSlot(breakfastPool, ctx, usageCount, excludeToday, rng);
    if (bf) {
      meals.breakfast = mealFromRecipe(bf, options.persons, priceMultiplier);
      usageCount.set(bf.id, (usageCount.get(bf.id) || 0) + 1);
      excludeToday.add(bf.id);
    }

    const lunch = pickForSlot(mainPool, ctx, usageCount, excludeToday, rng);
    if (lunch) {
      meals.lunch = mealFromRecipe(lunch, options.persons, priceMultiplier);
      usageCount.set(lunch.id, (usageCount.get(lunch.id) || 0) + 1);
      excludeToday.add(lunch.id);
    }

    const dinner = pickForSlot(mainPool, ctx, usageCount, excludeToday, rng);
    if (dinner) {
      meals.dinner = mealFromRecipe(dinner, options.persons, priceMultiplier);
      usageCount.set(dinner.id, (usageCount.get(dinner.id) || 0) + 1);
      excludeToday.add(dinner.id);
    }

    const snack = pickForSlot(snackPool, ctx, usageCount, excludeToday, rng);
    if (snack) {
      meals.snack = mealFromRecipe(snack, options.persons, priceMultiplier);
      usageCount.set(snack.id, (usageCount.get(snack.id) || 0) + 1);
      excludeToday.add(snack.id);
    }

    days.push({ index: d, label: DAYS[d], meals });
  }

  const plan = {
    options,
    days,
    notes,
    pools: { breakfast: breakfastPool, main: mainPool, snack: snackPool },
  };

  optimizeBudget(plan, ctx, usageCount, rng);
  computeTotals(plan);
  return plan;
}

// ---------------------------------------------------------------- OPTIMISATION BUDGET
// Le système essaie activement de revenir sous le budget : il remplace les
// repas les plus coûteux par des alternatives moins chères compatibles, et
// en dernier recours retire des collations non essentielles.
function optimizeBudget(plan, ctx, usageCount, rng) {
  const budget = plan.options.budget;
  let iterations = 0;

  function currentTotal() {
    let t = 0;
    for (const day of plan.days) {
      for (const slot of MEAL_SLOTS) {
        if (day.meals[slot]) t += day.meals[slot].priceTotal;
      }
    }
    return t;
  }

  function allSlots() {
    const slots = [];
    for (const day of plan.days) {
      for (const slot of MEAL_SLOTS) {
        if (day.meals[slot]) slots.push({ day, slot });
      }
    }
    return slots;
  }

  // Étape 1 : remplacer les repas chers par des alternatives moins chères
  while (currentTotal() > budget && iterations < 60) {
    iterations++;
    const slots = allSlots().sort((a, b) => b.day.meals[b.slot].priceTotal - a.day.meals[a.slot].priceTotal);
    let replaced = false;

    for (const { day, slot } of slots) {
      const poolKey = slot === "breakfast" ? "breakfast" : slot === "snack" ? "snack" : "main";
      const pool = plan.pools[poolKey];
      const currentMeal = day.meals[slot];
      const excludeIds = new Set(Object.values(day.meals).filter(Boolean).map(m => m.recipeId));
      const currentPrice = pool.find(p => p.id === currentMeal.recipeId)?.pricePerPersonBase ?? Infinity;
      const cheaperBase = pool.filter(r => !excludeIds.has(r.id) && r.pricePerPersonBase < currentPrice);
      // On essaie d'abord de rester sous le plafond de répétitions habituel,
      // puis on l'assouplit progressivement par paliers, en répartissant les
      // répétitions plutôt que de toujours reprendre la même recette.
      let cheaperOptions = [];
      for (let cap = MAX_USES_PER_WEEK; cap <= 7 && cheaperOptions.length === 0; cap++) {
        cheaperOptions = cheaperBase
          .filter(r => (usageCount.get(r.id) || 0) < cap)
          .sort((a, b) => (usageCount.get(a.id) || 0) - (usageCount.get(b.id) || 0) || a.pricePerPersonBase - b.pricePerPersonBase);
      }
      if (cheaperOptions.length > 0) {
        const chosen = cheaperOptions[0];
        const priceMultiplier = ctx.priceMultiplier;
        usageCount.set(currentMeal.recipeId, Math.max(0, (usageCount.get(currentMeal.recipeId) || 1) - 1));
        day.meals[slot] = mealFromRecipe(chosen, plan.options.persons, priceMultiplier);
        usageCount.set(chosen.id, (usageCount.get(chosen.id) || 0) + 1);
        replaced = true;
        break;
      }
    }
    if (!replaced) break;
  }

  // Étape 2 : en dernier recours, retirer les collations les plus chères
  while (currentTotal() > budget) {
    const snackSlots = plan.days.filter(d => d.meals.snack).sort((a, b) => b.meals.snack.priceTotal - a.meals.snack.priceTotal);
    if (snackSlots.length === 0) break;
    snackSlots[0].meals.snack = null;
  }

  if (currentTotal() > budget) {
    plan.notes.push("Le budget indiqué est très serré : nous avons optimisé au maximum, mais un léger dépassement subsiste. Essayez d'augmenter légèrement le budget ou de réduire le nombre de styles \"gourmand\"/\"cuisine marocaine\" pour plus de marge.");
  }
}

function computeTotals(plan) {
  let priceTotal = 0, kcalTotal = 0, proteinTotal = 0, carbsTotal = 0, fatTotal = 0, timeTotal = 0, mealCount = 0;
  for (const day of plan.days) {
    for (const slot of MEAL_SLOTS) {
      const m = day.meals[slot];
      if (!m) continue;
      priceTotal += m.priceTotal;
      kcalTotal += m.kcal;
      proteinTotal += m.protein;
      carbsTotal += m.carbs;
      fatTotal += m.fat;
      timeTotal += m.timeMin;
      mealCount++;
    }
  }
  plan.totals = {
    priceTotal: Math.round(priceTotal),
    budgetRespected: priceTotal <= plan.options.budget,
    remaining: Math.round(plan.options.budget - priceTotal),
    avgKcalPerDay: Math.round(kcalTotal / 7),
    avgProteinPerDay: Math.round(proteinTotal / 7),
    avgCarbsPerDay: Math.round(carbsTotal / 7),
    avgFatPerDay: Math.round(fatTotal / 7),
    avgPrepTime: mealCount ? Math.round(timeTotal / mealCount) : 0,
    mealCount,
  };
}

// ---------------------------------------------------------------- ACCÈS DIRECT À UNE RECETTE ENRICHIE
export function getRecipeById(id) {
  return getEnrichedRecipes().find(r => r.id === id) || null;
}

// Applique une recette précise à un créneau (utilisé après validation d'une
// proposition de remplacement dans l'interface).
export function setMealByRecipeId(plan, dayIndex, slot, recipeId) {
  const store = STORES_BY_ID[plan.options.storeId];
  const priceMultiplier = store ? store.priceMultiplier : 1;
  const recipe = getRecipeById(recipeId);
  if (!recipe) return plan;
  plan.days[dayIndex].meals[slot] = mealFromRecipe(recipe, plan.options.persons, priceMultiplier);
  computeTotals(plan);
  return plan;
}

// ---------------------------------------------------------------- CHANGER UN REPAS
export function replaceMeal(plan, dayIndex, slot, rng = Math.random) {
  const store = STORES_BY_ID[plan.options.storeId];
  const priceMultiplier = store ? store.priceMultiplier : 1;
  const ctx = { styles: plan.options.styles, needs: plan.options.needs, priceMultiplier };
  const poolKey = slot === "breakfast" ? "breakfast" : slot === "snack" ? "snack" : "main";
  const pool = plan.pools[poolKey];
  const day = plan.days[dayIndex];
  const current = day.meals[slot];
  if (!current) return plan;

  const usageCount = new Map();
  for (const d of plan.days) {
    for (const s of MEAL_SLOTS) {
      const m = d.meals[s];
      if (m) usageCount.set(m.recipeId, (usageCount.get(m.recipeId) || 0) + 1);
    }
  }

  const excludeIds = new Set(Object.values(day.meals).filter(Boolean).map(m => m.recipeId));
  const next = pickForSlot(pool, ctx, usageCount, excludeIds, rng);
  if (next) {
    day.meals[slot] = mealFromRecipe(next, plan.options.persons, priceMultiplier);
  }
  computeTotals(plan);
  return plan;
}

// ---------------------------------------------------------------- LISTE DE COURSES
export function buildShoppingList(plan) {
  const totals = new Map(); // ingredientId -> qty (already scaled to N persons)
  const persons = plan.options.persons;

  for (const day of plan.days) {
    for (const slot of MEAL_SLOTS) {
      const meal = day.meals[slot];
      if (!meal) continue;
      const recipe = RECIPES.find(r => r.id === meal.recipeId);
      if (!recipe) continue;
      const factor = persons / recipe.baseServings;
      for (const item of recipe.ingredients) {
        const scaled = item.qty * factor;
        totals.set(item.id, (totals.get(item.id) || 0) + scaled);
      }
    }
  }

  const groups = {};
  for (const [id, qty] of totals.entries()) {
    const ing = INGREDIENTS_BY_ID[id];
    if (!ing) continue;
    if (!groups[ing.category]) groups[ing.category] = [];
    groups[ing.category].push({ id, name: ing.name, unit: ing.unit, qty, display: formatQuantity(ing, qty) });
  }
  for (const cat of Object.keys(groups)) {
    groups[cat].sort((a, b) => a.name.localeCompare(b.name, "fr"));
  }
  return groups;
}

function formatQuantity(ing, qty) {
  if (ing.unit === "piece") {
    return `${Math.max(1, Math.ceil(qty))}`;
  }
  if (qty >= 1000) {
    return `${(qty / 1000).toFixed(1).replace(/\.0$/, "")} kg`;
  }
  const rounded = Math.ceil(qty / 10) * 10;
  return `${rounded} g`;
}

export { MEAL_SLOTS, MEAL_LABELS, DAYS, formatQuantity };
