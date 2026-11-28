// The budget state: one object for the whole household, loaded from the
// seed data in data.js and kept in localStorage when the browser allows it
// (in memory only when it does not). Every page reads from here, so adding a
// transaction, changing a budget, paying a bill or adding to a savings goal
// updates every total on every page at once.

import {
  BILLS,
  CATEGORIES,
  HOUSEHOLD,
  INCOME,
  MONTHLY_HISTORY,
  SAVINGS_GOALS,
  TRANSACTIONS,
} from './data.js';

const STORAGE_KEY = 'nestegg-budget-v1';

function seedState() {
  return {
    household: HOUSEHOLD,
    income: INCOME.map((row) => ({ ...row })),
    categories: CATEGORIES.map((row) => ({ ...row })),
    transactions: TRANSACTIONS.map((row) => ({ ...row })),
    bills: BILLS.map((row) => ({ ...row })),
    goals: SAVINGS_GOALS.map((row) => ({ ...row })),
    history: MONTHLY_HISTORY.map((row) => ({ ...row })),
    nextTransactionId: TRANSACTIONS.length + 1,
  };
}

function loadStored() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export const state = loadStored() ?? seedState();

export function saveState() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage blocked (for example on a hosted page): the state still works
    // for this session, it just does not survive a reload.
  }
}

export function resetState() {
  const fresh = seedState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
  saveState();
}

// ---- Derived figures -------------------------------------------------------

export function totalIncome() {
  return state.income.reduce((sum, row) => sum + row.amount, 0);
}

export function totalSpending() {
  return state.transactions.reduce((sum, row) => sum + row.amount, 0);
}

export function totalBudget() {
  return state.categories.reduce((sum, row) => sum + row.budget, 0);
}

export function spentInCategory(categoryId) {
  return state.transactions
    .filter((row) => row.category === categoryId)
    .reduce((sum, row) => sum + row.amount, 0);
}

export function categoryById(categoryId) {
  return state.categories.find((row) => row.id === categoryId);
}

export function billsDue() {
  return state.bills.filter((bill) => !bill.paid);
}

export function billsDueTotal() {
  return billsDue().reduce((sum, bill) => sum + bill.amount, 0);
}

export function totalSaved() {
  return state.goals.reduce((sum, goal) => sum + goal.saved, 0);
}

// ---- Mutations -------------------------------------------------------------

export function addTransaction({ date, description, category, amount }) {
  const id = `t${String(state.nextTransactionId).padStart(2, '0')}`;
  state.nextTransactionId += 1;
  state.transactions.push({ id, date, description, category, amount });
  state.transactions.sort((a, b) => (a.date < b.date ? 1 : -1));
  saveState();
  return id;
}

export function setBudget(categoryId, amount) {
  const category = categoryById(categoryId);
  if (!category) return false;
  category.budget = Math.max(0, Math.round(amount));
  saveState();
  return true;
}

export function markBillPaid(billId) {
  const bill = state.bills.find((row) => row.id === billId);
  if (!bill || bill.paid) return false;
  bill.paid = true;
  saveState();
  return true;
}

export function addToGoal(goalId, amount) {
  const goal = state.goals.find((row) => row.id === goalId);
  if (!goal || amount <= 0) return false;
  goal.saved = Math.min(goal.target, goal.saved + Math.round(amount));
  saveState();
  return true;
}
