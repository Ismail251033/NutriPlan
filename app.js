// =========================================================================
// NUTRIPLAN MAROC — CONTRÔLEUR PRINCIPAL
// =========================================================================
import {
  generateWeeklyPlan, replaceMeal, setMealByRecipeId, getRecipeById,
  buildShoppingList, formatQuantity, MEAL_SLOTS, MEAL_LABELS, DAYS,
} from "./generator.js";
import { STORES } from "./data/stores.js";
import { RECIPES } from "./data/recipes.js";
import { INGREDIENTS_BY_ID } from "./data/ingredients.js";

const RECIPES_BY_ID = Object.fromEntries(RECIPES.map(r => [r.id, r]));
const STORAGE_KEY = "nutriplan_state_v1";
const SHOPPING_CHECK_KEY_PREFIX = "nutriplan_shopping_v1_";

// ---------------------------------------------------------------- OPTIONS DE RÉFÉRENCE (UI)
const STYLE_OPTIONS = [
  { id: "rapide", label: "Rapide", icon: "⚡" },
  { id: "proteine", label: "Riche en protéines", icon: "💪" },
  { id: "healthy", label: "Healthy", icon: "🥗" },
  { id: "familial", label: "Familial", icon: "👨‍👩‍👧" },
  { id: "gourmand", label: "Gourmand", icon: "😋" },
  { id: "monde", label: "Saveurs du monde", icon: "🌍" },
  { id: "economique", label: "Économique", icon: "💰" },
  { id: "marocain", label: "Cuisine marocaine", icon: "🇲🇦" },
];

const NEEDS_OPTIONS = [
  { id: "aucun", label: "Aucun", icon: "✅" },
  { id: "vegetarien", label: "Végétarien", icon: "🥦" },
  { id: "vegan", label: "Végan", icon: "🌱" },
  { id: "sans_lactose", label: "Sans lactose", icon: "🚫🥛" },
  { id: "sans_gluten", label: "Sans gluten", icon: "🌾" },
  { id: "halal", label: "Halal", icon: "☪️" },
  { id: "faible_sucre", label: "Faible en sucre", icon: "🍬" },
  { id: "faible_sel", label: "Faible en sel", icon: "🧂" },
  { id: "riche_proteines", label: "Riche en protéines", icon: "💪" },
  { id: "allergie_arachides", label: "Allergie aux arachides", icon: "🥜" },
  { id: "allergie_oeufs", label: "Allergie aux œufs", icon: "🥚" },
  { id: "allergie_lait", label: "Allergie au lait", icon: "🥛" },
  { id: "allergie_fruits_a_coque", label: "Allergie aux fruits à coque", icon: "🌰" },
];

const EQUIPMENT_OPTIONS = [
  { id: "plaque", label: "Plaque de cuisson", icon: "🔥" },
  { id: "four", label: "Four", icon: "🔥" },
  { id: "airfryer", label: "Air Fryer", icon: "🍟" },
  { id: "grill", label: "Grill", icon: "🥩" },
  { id: "mijoteuse", label: "Mijoteuse", icon: "🍲" },
  { id: "microondes", label: "Micro-ondes", icon: "⚡" },
  { id: "blender", label: "Blender", icon: "🥤" },
  { id: "ricecooker", label: "Rice Cooker", icon: "🍚" },
  { id: "robot", label: "Robot de cuisine", icon: "🤖" },
];

const PERSON_OPTIONS = ["1", "2", "3", "4", "5", "6", "7", "8+"];
const LOADING_MESSAGES = [
  "Analyse de vos préférences…",
  "Optimisation du budget…",
  "Création de votre menu…",
  "Calcul des valeurs nutritionnelles…",
];

// ---------------------------------------------------------------- ÉTAT
function defaultState() {
  return {
    storeId: null,
    budget: 350,
    persons: 4,
    styles: [],
    needs: [],
    equipment: [],
    plan: null,
    activeDay: 0,
    theme: null,
  };
}

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return { ...defaultState(), ...parsed };
  } catch (e) {
    console.warn("Impossible de charger l'état sauvegardé", e);
    return defaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn("Impossible de sauvegarder l'état", e);
  }
}

// ---------------------------------------------------------------- THÈME (MODE SOMBRE)
function initTheme() {
  const saved = state.theme;
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const theme = saved || (prefersDark ? "dark" : "light");
  applyTheme(theme);
}
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  document.getElementById("darkModeBtn").textContent = theme === "dark" ? "☀️" : "🌙";
  state.theme = theme;
  saveState();
}
document.getElementById("darkModeBtn").addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});

// ---------------------------------------------------------------- NAVIGATION ENTRE ÉCRANS
function showScreen(name) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  const target = document.querySelector(`.screen[data-screen="${name}"]`);
  if (target) target.classList.add("active");
  window.scrollTo(0, 0);
}

// ================================================================== ACCUEIL
document.getElementById("startBtn").addEventListener("click", () => {
  currentStep = 1;
  renderWizardStep();
  showScreen("wizard");
});
document.getElementById("logoHomeBtn").addEventListener("click", () => showScreen("home"));
document.getElementById("resumeBtn").addEventListener("click", () => {
  if (state.plan) {
    renderResults();
    showScreen("results");
  }
});
if (state.plan) document.getElementById("resumeBtn").hidden = false;

// ================================================================== ASSISTANT (WIZARD)
const TOTAL_STEPS = 6;
let currentStep = 1;

function buildProgressTrack() {
  const track = document.getElementById("progressTrack");
  track.innerHTML = "";
  for (let i = 1; i <= TOTAL_STEPS; i++) {
    const li = document.createElement("li");
    li.className = "progress-dot";
    li.dataset.step = i;
    track.appendChild(li);
  }
}
buildProgressTrack();

function updateProgressUI() {
  document.querySelectorAll(".progress-dot").forEach(dot => {
    const step = Number(dot.dataset.step);
    dot.classList.toggle("done", step < currentStep);
    dot.classList.toggle("current", step === currentStep);
  });
  document.getElementById("wizardStepCount").textContent = `${currentStep} / ${TOTAL_STEPS}`;
  document.getElementById("wizardBackBtn").disabled = currentStep === 1;
  document.getElementById("wizardPrevBtn").hidden = currentStep === 1;
  const nextBtn = document.getElementById("wizardNextBtn");
  nextBtn.textContent = currentStep === TOTAL_STEPS ? "✨ Générer mon programme" : "Continuer →";
}

function renderWizardStep() {
  document.querySelectorAll(".wizard-step").forEach(el => {
    el.hidden = Number(el.dataset.step) !== currentStep;
  });
  updateProgressUI();
}

document.getElementById("wizardBackBtn").addEventListener("click", goPrevStep);
document.getElementById("wizardPrevBtn").addEventListener("click", goPrevStep);
document.getElementById("wizardNextBtn").addEventListener("click", goNextStep);

function goPrevStep() {
  if (currentStep === 1) { showScreen("home"); return; }
  currentStep--;
  renderWizardStep();
}
function goNextStep() {
  if (!validateStep(currentStep)) {
    showToast(stepValidationMessage(currentStep));
    return;
  }
  if (currentStep === TOTAL_STEPS) {
    startGeneration();
    return;
  }
  currentStep++;
  renderWizardStep();
}

function validateStep(step) {
  if (step === 1) return !!state.storeId;
  if (step === 3) return getPersonsCount() >= 1;
  return true; // budget a toujours une valeur, styles/besoins/équipements sont optionnels
}
function stepValidationMessage(step) {
  if (step === 1) return "Sélectionnez un magasin pour continuer.";
  if (step === 3) return "Indiquez le nombre de personnes.";
  return "";
}

// ---- Étape 1 : magasins ----
function renderStoreGrid() {
  const grid = document.getElementById("storeGrid");
  grid.innerHTML = "";
  STORES.forEach(store => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "store-card" + (state.storeId === store.id ? " selected" : "");
    card.innerHTML = `<span class="store-icon">${store.icon}</span><span class="store-name">${store.name}</span><span class="store-desc">${store.description}</span>`;
    card.addEventListener("click", () => {
      state.storeId = store.id;
      saveState();
      renderStoreGrid();
    });
    grid.appendChild(card);
  });
}
renderStoreGrid();

// ---- Étape 2 : budget ----
const budgetSlider = document.getElementById("budgetSlider");
const budgetAmount = document.getElementById("budgetAmount");
function updateBudgetUI() {
  budgetSlider.value = state.budget;
  budgetAmount.textContent = state.budget;
  const pct = ((state.budget - 100) / (1000 - 100)) * 100;
  budgetSlider.style.setProperty("--fill", `${pct}%`);
}
budgetSlider.addEventListener("input", () => {
  state.budget = Number(budgetSlider.value);
  updateBudgetUI();
  saveState();
});
updateBudgetUI();

// ---- Étape 3 : personnes ----
function getPersonsCount() {
  return Number(state.persons) || 0;
}
function renderPersonsGrid() {
  const grid = document.getElementById("personsGrid");
  grid.innerHTML = "";
  const customWrap = document.getElementById("personsCustomWrap");
  PERSON_OPTIONS.forEach(opt => {
    const card = document.createElement("button");
    card.type = "button";
    const isEight = opt === "8+";
    const selected = isEight ? (state.persons >= 8) : (Number(opt) === state.persons && state.persons < 8);
    card.className = "person-card" + (selected ? " selected" : "");
    card.textContent = opt;
    card.addEventListener("click", () => {
      if (isEight) {
        state.persons = Math.max(8, state.persons || 8);
        customWrap.hidden = false;
        document.getElementById("personsCustomInput").value = state.persons;
      } else {
        state.persons = Number(opt);
        customWrap.hidden = true;
      }
      saveState();
      renderPersonsGrid();
    });
    grid.appendChild(card);
  });
  customWrap.hidden = !(state.persons >= 8);
}
document.getElementById("personsCustomInput").addEventListener("input", (e) => {
  const val = Math.max(1, Math.min(30, Number(e.target.value) || 8));
  state.persons = val;
  saveState();
});
renderPersonsGrid();

// ---- Étape 4/5/6 : cartes à choix multiple ----
function renderChipGrid(containerId, options, stateKey, exclusiveId = null) {
  const grid = document.getElementById(containerId);
  grid.innerHTML = "";
  options.forEach(opt => {
    const selected = state[stateKey].includes(opt.id);
    const card = document.createElement("button");
    card.type = "button";
    card.className = "chip-card" + (selected ? " selected" : "");
    card.innerHTML = `<span class="chip-icon">${opt.icon}</span><span>${opt.label}</span>`;
    card.addEventListener("click", () => {
      toggleChip(stateKey, opt.id, exclusiveId);
      renderChipGrid(containerId, options, stateKey, exclusiveId);
    });
    grid.appendChild(card);
  });
}
function toggleChip(stateKey, id, exclusiveId) {
  const arr = state[stateKey];
  if (exclusiveId && id === exclusiveId) {
    state[stateKey] = [];
    saveState();
    return;
  }
  if (arr.includes(id)) {
    state[stateKey] = arr.filter(x => x !== id);
  } else {
    let next = arr.filter(x => x !== exclusiveId);
    next.push(id);
    state[stateKey] = next;
  }
  saveState();
}
renderChipGrid("stylesGrid", STYLE_OPTIONS, "styles");
renderChipGrid("needsGrid", NEEDS_OPTIONS, "needs", "aucun");
renderChipGrid("equipmentGrid", EQUIPMENT_OPTIONS, "equipment");

// ================================================================== ÉCRAN DE CHARGEMENT + GÉNÉRATION
function startGeneration() {
  showScreen("loading");
  const bar = document.getElementById("loadingBarFill");
  const msg = document.getElementById("loadingMessage");
  bar.style.width = "0%";
  let i = 0;
  msg.textContent = LOADING_MESSAGES[0];
  bar.style.width = `${(1 / LOADING_MESSAGES.length) * 100}%`;

  const interval = setInterval(() => {
    i++;
    if (i < LOADING_MESSAGES.length) {
      msg.textContent = LOADING_MESSAGES[i];
      bar.style.width = `${((i + 1) / LOADING_MESSAGES.length) * 100}%`;
    } else {
      clearInterval(interval);
      runGeneration();
    }
  }, 480);
}

function runGeneration() {
  const options = {
    storeId: state.storeId,
    budget: state.budget,
    persons: getPersonsCount(),
    styles: state.styles,
    needs: state.needs,
    equipment: state.equipment,
  };
  const plan = generateWeeklyPlan(options);
  state.plan = plan;
  state.activeDay = 0;
  saveState();
  document.getElementById("resumeBtn").hidden = false;
  renderResults();
  showScreen("results");
}

document.getElementById("editPrefsBtn").addEventListener("click", () => {
  currentStep = 1;
  renderWizardStep();
  showScreen("wizard");
});

// ================================================================== RÉSULTATS
function renderResults() {
  if (!state.plan) return;
  renderBudgetSummary();
  renderDayTabs();
  renderMealsForDay(state.activeDay);
}

function storeName(id) {
  const s = STORES.find(x => x.id === id);
  return s ? s.name : id;
}

function renderBudgetSummary() {
  const plan = state.plan;
  const wrap = document.getElementById("budgetSummary");
  const respected = plan.totals.budgetRespected;
  const pct = Math.min(100, Math.round((plan.totals.priceTotal / plan.options.budget) * 100));
  wrap.innerHTML = `
    <div class="budget-summary-row"><span>Magasin</span><strong>${storeName(plan.options.storeId)} · ${plan.options.persons} pers.</strong></div>
    <div class="budget-summary-row"><span>Budget</span><strong>${plan.options.budget} DH</strong></div>
    <div class="budget-summary-row"><span>Coût estimé</span><strong>≈ ${plan.totals.priceTotal} DH</strong></div>
    <div class="budget-summary-row"><span>${respected ? "Reste estimé" : "Dépassement estimé"}</span><strong>≈ ${Math.abs(plan.totals.remaining)} DH</strong></div>
    <div class="budget-bar-track"><div class="budget-bar-fill" style="width:${pct}%; background:${respected ? "linear-gradient(90deg, var(--primary), var(--accent))" : "linear-gradient(90deg, var(--accent2), var(--accent2))"}"></div></div>
    <span class="budget-status-badge ${respected ? "badge-ok" : "badge-over"}">${respected ? "🟢 Budget respecté" : "🔴 Budget dépassé"}</span>
    <p class="budget-note">Les prix sont approximatifs et peuvent varier selon le magasin, les promotions et les quantités.</p>
    ${plan.notes.length ? `<p class="budget-note">ℹ️ ${plan.notes.join(" ")}</p>` : ""}
  `;
}

function renderDayTabs() {
  const wrap = document.getElementById("dayTabs");
  wrap.innerHTML = "";
  DAYS.forEach((label, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "day-tab" + (idx === state.activeDay ? " active" : "");
    btn.textContent = label;
    btn.addEventListener("click", () => {
      state.activeDay = idx;
      saveState();
      renderDayTabs();
      renderMealsForDay(idx);
    });
    wrap.appendChild(btn);
  });
}

function scaledIngredients(recipe, persons) {
  const factor = persons / recipe.baseServings;
  return recipe.ingredients.map(item => {
    const ing = INGREDIENTS_BY_ID[item.id];
    const qty = item.qty * factor;
    return { name: ing.name, display: formatQuantity(ing, qty) };
  });
}

function renderMealCard(slot, meal, dayIndex) {
  const label = MEAL_LABELS[slot];
  if (!meal) {
    return `
      <div class="meal-card">
        <p class="meal-slot-label">${label}</p>
        <p class="meal-card-empty">Pas de repas prévu ici — retiré pour respecter votre budget.</p>
      </div>`;
  }
  const recipe = RECIPES_BY_ID[meal.recipeId];
  const ingredients = scaledIngredients(recipe, meal.persons);
  return `
    <div class="meal-card" data-day="${dayIndex}" data-slot="${slot}">
      <p class="meal-slot-label">${label}</p>
      <div class="meal-header">
        <div>
          <h3 class="meal-name">${recipe.emoji} ${recipe.name}</h3>
          <p class="meal-persons">Pour ${meal.persons} personne${meal.persons > 1 ? "s" : ""}</p>
        </div>
        <button class="meal-change-btn js-change-meal" title="Changer ce repas" aria-label="Changer ce repas">🔄</button>
      </div>
      <div class="meal-stats">
        <div class="meal-stat"><div class="meal-stat-value">${meal.protein} g</div><div class="meal-stat-label">Protéines</div></div>
        <div class="meal-stat"><div class="meal-stat-value">${meal.carbs} g</div><div class="meal-stat-label">Glucides</div></div>
        <div class="meal-stat"><div class="meal-stat-value">${meal.fat} g</div><div class="meal-stat-label">Lipides</div></div>
        <div class="meal-stat"><div class="meal-stat-value">${meal.kcal}</div><div class="meal-stat-label">Kcal</div></div>
        <div class="meal-stat"><div class="meal-stat-value">${meal.timeMin} min</div><div class="meal-stat-label">Temps</div></div>
      </div>
      <p class="meal-price">💰 Prix estimé : ≈ ${meal.priceTotal} DH</p>
      <p class="meal-section-title">Ingrédients</p>
      <div class="ingredient-list">
        ${ingredients.map(i => `<div class="ingredient-row"><span>${i.name}</span><span>${i.display}</span></div>`).join("")}
      </div>
      <p class="meal-section-title">Préparation</p>
      <ol class="step-list">${recipe.steps.map(s => `<li>${s}</li>`).join("")}</ol>
    </div>`;
}

function renderMealsForDay(dayIndex) {
  const day = state.plan.days[dayIndex];
  const wrap = document.getElementById("mealsList");
  wrap.innerHTML = MEAL_SLOTS.map(slot => renderMealCard(slot, day.meals[slot], dayIndex)).join("");
  wrap.querySelectorAll(".js-change-meal").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const card = e.target.closest(".meal-card");
      openChangeMealModal(Number(card.dataset.day), card.dataset.slot);
    });
  });
}

document.getElementById("viewShoppingBtn").addEventListener("click", () => {
  renderShoppingList();
  showScreen("shopping");
});
document.getElementById("viewSummaryBtn").addEventListener("click", () => {
  renderSummary();
  showScreen("summary");
});

// ================================================================== MODALE "CHANGER UN REPAS"
function clonePlan(plan) {
  return typeof structuredClone === "function" ? structuredClone(plan) : JSON.parse(JSON.stringify(plan));
}

function openChangeMealModal(dayIndex, slot) {
  const overlay = document.getElementById("mealModalOverlay");
  const card = document.getElementById("mealModalCard");
  const currentMeal = state.plan.days[dayIndex].meals[slot];
  if (!currentMeal) return;

  const preview = clonePlan(state.plan);
  replaceMeal(preview, dayIndex, slot);
  const proposedMeal = preview.days[dayIndex].meals[slot];
  const proposedRecipe = RECIPES_BY_ID[proposedMeal.recipeId];

  const sameRecipe = proposedMeal.recipeId === currentMeal.recipeId;

  card.innerHTML = `
    <h3 class="modal-title" id="mealModalTitle">Nouvelle proposition</h3>
    <p class="modal-sub">Pour le ${DAYS[dayIndex]} · ${MEAL_LABELS[slot]}</p>
    <div class="modal-proposal">
      <h4 class="meal-name">${proposedRecipe.emoji} ${proposedRecipe.name}</h4>
      <div class="meal-stats" style="margin-top:12px;">
        <div class="meal-stat"><div class="meal-stat-value">${proposedMeal.protein} g</div><div class="meal-stat-label">Protéines</div></div>
        <div class="meal-stat"><div class="meal-stat-value">${proposedMeal.kcal}</div><div class="meal-stat-label">Kcal</div></div>
        <div class="meal-stat"><div class="meal-stat-value">${proposedMeal.timeMin} min</div><div class="meal-stat-label">Temps</div></div>
      </div>
      <p class="meal-price" style="margin-top:12px;">💰 ≈ ${proposedMeal.priceTotal} DH</p>
      ${sameRecipe ? `<p class="modal-sub">Aucune autre alternative compatible n'a été trouvée pour ce créneau avec vos critères actuels.</p>` : ""}
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" id="modalCancelBtn">Annuler</button>
      <button class="btn btn-primary" id="modalAcceptBtn" ${sameRecipe ? "disabled" : ""}>Accepter</button>
    </div>
  `;
  overlay.hidden = false;

  document.getElementById("modalCancelBtn").addEventListener("click", closeModal);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) closeModal(); }, { once: true });
  document.getElementById("modalAcceptBtn").addEventListener("click", () => {
    setMealByRecipeId(state.plan, dayIndex, slot, proposedMeal.recipeId);
    saveState();
    renderResults();
    closeModal();
    showToast("Repas mis à jour ✅");
  });
}
function closeModal() {
  document.getElementById("mealModalOverlay").hidden = true;
}

// ================================================================== LISTE DE COURSES
function shoppingStorageKey() {
  return SHOPPING_CHECK_KEY_PREFIX + (state.plan ? state.plan.options.storeId + "_" + state.plan.totals.priceTotal : "default");
}
function loadShoppingChecks() {
  try { return JSON.parse(localStorage.getItem(shoppingStorageKey()) || "{}"); } catch (e) { return {}; }
}
function saveShoppingChecks(checks) {
  localStorage.setItem(shoppingStorageKey(), JSON.stringify(checks));
}

function renderShoppingList() {
  if (!state.plan) return;
  const groups = buildShoppingList(state.plan);
  const checks = loadShoppingChecks();
  const wrap = document.getElementById("shoppingGroups");
  wrap.innerHTML = "";

  const categoryIcons = { "Viandes & poissons": "🥩", "Fruits & légumes": "🥬", "Féculents": "🍚", "Produits laitiers": "🥛", "Épicerie": "🧺" };

  let total = 0, checkedCount = 0;
  Object.entries(groups).forEach(([category, items]) => {
    const groupEl = document.createElement("div");
    groupEl.className = "shopping-group";
    groupEl.innerHTML = `<p class="shopping-group-title">${categoryIcons[category] || "🛒"} ${category}</p>`;
    items.forEach(item => {
      total++;
      const isChecked = !!checks[item.id];
      if (isChecked) checkedCount++;
      const row = document.createElement("div");
      row.className = "shopping-item" + (isChecked ? " checked" : "");
      row.innerHTML = `<span class="shopping-checkbox">${isChecked ? "✓" : ""}</span><span class="shopping-item-name">${item.name}</span><span class="shopping-item-qty">${item.display}</span>`;
      row.addEventListener("click", () => {
        const c = loadShoppingChecks();
        c[item.id] = !c[item.id];
        saveShoppingChecks(c);
        renderShoppingList();
      });
      groupEl.appendChild(row);
    });
    wrap.appendChild(groupEl);
  });

  document.getElementById("shoppingProgress").innerHTML = `<div class="shopping-progress-fill" style="width:${total ? (checkedCount / total) * 100 : 0}%"></div>`;
}

document.getElementById("resetShoppingBtn").addEventListener("click", () => {
  saveShoppingChecks({});
  renderShoppingList();
  showToast("Liste réinitialisée");
});
document.getElementById("shoppingBackBtn").addEventListener("click", () => { renderResults(); showScreen("results"); });
document.getElementById("summaryBackBtn").addEventListener("click", () => { renderResults(); showScreen("results"); });

// ================================================================== RÉSUMÉ HEBDOMADAIRE
function renderSummary() {
  if (!state.plan) return;
  const t = state.plan.totals;
  const grid = document.getElementById("summaryGrid");
  grid.innerHTML = `
    <div class="summary-card"><span class="summary-card-icon">🔥</span><div class="summary-card-value">${t.avgKcalPerDay}</div><div class="summary-card-label">Kcal moyennes / jour</div></div>
    <div class="summary-card"><span class="summary-card-icon">🥩</span><div class="summary-card-value">${t.avgProteinPerDay} g</div><div class="summary-card-label">Protéines / jour</div></div>
    <div class="summary-card"><span class="summary-card-icon">🍚</span><div class="summary-card-value">${t.avgCarbsPerDay} g</div><div class="summary-card-label">Glucides / jour</div></div>
    <div class="summary-card"><span class="summary-card-icon">🥑</span><div class="summary-card-value">${t.avgFatPerDay} g</div><div class="summary-card-label">Lipides / jour</div></div>
    <div class="summary-card"><span class="summary-card-icon">💰</span><div class="summary-card-value">${t.priceTotal} DH</div><div class="summary-card-label">Budget estimé</div></div>
    <div class="summary-card"><span class="summary-card-icon">⏱️</span><div class="summary-card-value">${t.avgPrepTime} min</div><div class="summary-card-label">Temps moyen / repas</div></div>
    <div class="summary-card"><span class="summary-card-icon">📅</span><div class="summary-card-value">${t.mealCount}</div><div class="summary-card-label">Repas cette semaine</div></div>
  `;

  const maxKcal = 700; // échelle indicative pour un repas
  const rows = [
    { label: "Petit-déj.", key: "breakfast" },
    { label: "Déjeuner", key: "lunch" },
    { label: "Dîner", key: "dinner" },
    { label: "Collation", key: "snack" },
  ].map(r => {
    const values = state.plan.days.map(d => d.meals[r.key]?.kcal || 0).filter(v => v > 0);
    const avg = values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0;
    const pct = Math.min(100, Math.round((avg / maxKcal) * 100));
    return `<div class="bar-row"><span class="bar-row-label">${r.label}</span><div class="bar-row-track"><div class="bar-row-fill" style="width:${pct}%"></div></div><span class="bar-row-value">${avg} kcal</span></div>`;
  }).join("");

  const priceRows = state.plan.days.map(d => {
    let dayTotal = 0;
    MEAL_SLOTS.forEach(s => { if (d.meals[s]) dayTotal += d.meals[s].priceTotal; });
    const maxDay = Math.max(1, ...state.plan.days.map(dd => MEAL_SLOTS.reduce((s, sl) => s + (dd.meals[sl]?.priceTotal || 0), 0)));
    const pct = Math.round((dayTotal / maxDay) * 100);
    return `<div class="bar-row"><span class="bar-row-label">${d.label}</span><div class="bar-row-track"><div class="bar-row-fill" style="width:${pct}%"></div></div><span class="bar-row-value">${dayTotal} DH</span></div>`;
  }).join("");

  document.getElementById("summaryCharts").innerHTML = `
    <div class="chart-block"><p class="chart-title">🔥 Calories moyennes par type de repas</p>${rows}</div>
    <div class="chart-block"><p class="chart-title">💰 Coût estimé par jour</p>${priceRows}</div>
  `;
}

// ================================================================== TOAST
let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2600);
}

// ================================================================== PWA : INSTALLATION
let deferredPrompt = null;
const installBtn = document.getElementById("installBtn");

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.hidden = false;
});

installBtn.addEventListener("click", async () => {
  if (!deferredPrompt) {
    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
    showToast(isIOS
      ? "Sur iPhone/iPad : appuyez sur Partager puis \"Sur l'écran d'accueil\"."
      : "Ouvrez le menu de votre navigateur puis \"Installer l'application\".");
    return;
  }
  installBtn.hidden = true;
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  if (outcome !== "accepted") installBtn.hidden = false;
  deferredPrompt = null;
});

window.addEventListener("appinstalled", () => {
  installBtn.hidden = true;
  showToast("Application installée 🎉");
});

// ================================================================== SERVICE WORKER
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(err => {
      console.warn("Échec de l'enregistrement du service worker :", err);
    });
  });
}

// ================================================================== INITIALISATION
initTheme();
showScreen("home");
