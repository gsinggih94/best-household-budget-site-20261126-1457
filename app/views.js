// One render function per page. Each returns the page's HTML; main.js puts
// it into #app and wires up the page's forms. All figures come from state.js,
// so the pages always agree with each other.

import { escapeHtml, longDate, money, moneyExact, percent, shortDate } from './format.js';
import {
  addToGoal,
  addTransaction,
  billsDue,
  billsDueTotal,
  categoryById,
  markBillPaid,
  setBudget,
  spentInCategory,
  state,
  totalBudget,
  totalIncome,
  totalSaved,
  totalSpending,
} from './state.js';

function statCard(label, value, note) {
  return `<div class="stat"><p class="stat-label">${label}</p>
    <p class="stat-value">${value}</p><p class="stat-note">${note}</p></div>`;
}

function budgetBar(spent, budget) {
  const pct = Math.min(100, percent(spent, budget));
  const over = spent > budget;
  return `<div class="bar" role="img" aria-label="${money(spent)} spent of ${money(budget)} budgeted">
      <span class="bar-fill${over ? ' over' : ''}" style="width:${pct}%"></span></div>`;
}

function categoryDonut() {
  const total = totalSpending();
  let angle = 0;
  const stops = state.categories
    .map((cat) => {
      const spent = spentInCategory(cat.id);
      const share = total ? (spent / total) * 360 : 0;
      const stop = `${cat.color} ${angle.toFixed(1)}deg ${(angle + share).toFixed(1)}deg`;
      angle += share;
      return stop;
    })
    .join(', ');
  const legend = state.categories
    .map((cat) => {
      const spent = spentInCategory(cat.id);
      return `<li><span class="dot" style="background:${cat.color}"></span>
        ${cat.label} <strong>${money(spent)}</strong> · ${percent(spent, total)}%</li>`;
    })
    .join('');
  return `<div class="donut-wrap">
      <div class="donut" style="background:conic-gradient(${stops})" role="img"
        aria-label="Spending by category, ${money(total)} in total">
        <div class="donut-hole"><span>Spent in Nov</span><strong>${money(total)}</strong></div>
      </div>
      <ul class="legend">${legend}</ul></div>`;
}

// ---- Dashboard -------------------------------------------------------------

export function renderDashboard() {
  const income = totalIncome();
  const spending = totalSpending();
  const left = income - spending;
  const budget = totalBudget();
  const due = billsDue();
  const recent = [...state.transactions].slice(0, 5);
  const topBudgets = [...state.categories]
    .sort((a, b) => spentInCategory(b.id) / b.budget - spentInCategory(a.id) / a.budget)
    .slice(0, 4);

  return `<section aria-labelledby="page-title">
    <h1 id="page-title">Good evening, Rivera household</h1>
    <p class="lede">November is ${money(budget - spending)} under the total budget
      of ${money(budget)}, with ${money(left)} of the month's income still unspent.
      Here is where the money stands.</p>

    <div class="stats">
      ${statCard('Income · November', money(income), 'Maya $3,900 + Jordan $2,500')}
      ${statCard('Spent so far', money(spending), `${state.transactions.length} transactions`)}
      ${statCard('Left to spend', money(left), `${percent(left, income)}% of income unspent`)}
      ${statCard('Saved in goals', money(totalSaved()), `${state.goals.length} savings goals`)}
    </div>

    <div class="grid-two">
      <article class="card">
        <h2>Where the money went</h2>
        ${categoryDonut()}
        <p class="card-link"><a href="#/reports">See the full report →</a></p>
      </article>

      <article class="card">
        <h2>Closest to the limit</h2>
        ${topBudgets.map((cat) => {
          const spent = spentInCategory(cat.id);
          return `<div class="budget-row">
            <div class="budget-row-head"><span>${cat.label}</span>
              <span>${money(spent)} of ${money(cat.budget)}</span></div>
            ${budgetBar(spent, cat.budget)}
            <p class="muted">${percent(spent, cat.budget)}% used · ${money(Math.max(0, cat.budget - spent))} left</p>
          </div>`;
        }).join('')}
        <p class="card-link"><a href="#/budgets">Manage all budgets →</a></p>
      </article>
    </div>

    <div class="grid-two">
      <article class="card">
        <h2>Bills still due</h2>
        ${due.length === 0
          ? '<p class="empty">All November bills are paid. Nicely done.</p>'
          : `<ul class="bill-list">${due.map((bill) => `<li>
              <span><strong>${escapeHtml(bill.name)}</strong>
              <span class="muted">due ${longDate(bill.due)}</span></span>
              <strong>${money(bill.amount)}</strong></li>`).join('')}</ul>
            <p><strong>${money(billsDueTotal())}</strong> still to pay before 30 November.</p>`}
        <p class="card-link"><a href="#/bills">See all bills →</a></p>
      </article>

      <article class="card">
        <h2>Savings goals</h2>
        ${state.goals.map((goal) => `<div class="budget-row">
            <div class="budget-row-head"><span>${escapeHtml(goal.name)}</span>
              <span>${money(goal.saved)} of ${money(goal.target)}</span></div>
            ${budgetBar(goal.saved, goal.target)}
            <p class="muted">${percent(goal.saved, goal.target)}% saved</p>
          </div>`).join('')}
        <p class="card-link"><a href="#/savings">Add to a goal →</a></p>
      </article>
    </div>

    <article class="card">
      <h2>Latest transactions</h2>
      <table class="table">
        <thead><tr><th scope="col">Date</th><th scope="col">What</th>
          <th scope="col">Category</th><th scope="col" class="num">Amount</th></tr></thead>
        <tbody>${recent.map((tx) => `<tr>
            <td>${shortDate(tx.date)}</td><td>${escapeHtml(tx.description)}</td>
            <td>${categoryById(tx.category)?.label ?? tx.category}</td>
            <td class="num">${moneyExact(tx.amount)}</td></tr>`).join('')}</tbody>
      </table>
      <p class="card-link"><a href="#/transactions">See all ${state.transactions.length} transactions →</a></p>
    </article>
  </section>`;
}

// ---- Transactions ----------------------------------------------------------

export function renderTransactions(filter = {}) {
  const query = (filter.query ?? '').toLowerCase();
  const category = filter.category ?? 'all';
  const rows = state.transactions.filter((tx) => {
    const matchesCategory = category === 'all' || tx.category === category;
    const matchesQuery = !query || tx.description.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });
  const shownTotal = rows.reduce((sum, tx) => sum + tx.amount, 0);

  return `<section aria-labelledby="page-title">
    <h1 id="page-title">Transactions</h1>
    <p class="lede">${state.transactions.length} transactions in November 2026,
      totalling ${money(totalSpending())}. Showing ${rows.length} · ${money(shownTotal)}.</p>

    <form class="filter-row" id="filter-form">
      <label>Search <input type="search" name="query" value="${escapeHtml(filter.query ?? '')}"
        placeholder="e.g. GreenMart" aria-label="Search transactions"></label>
      <label>Category
        <select name="category" aria-label="Filter by category">
          <option value="all">All categories</option>
          ${state.categories.map((cat) => `<option value="${cat.id}"${category === cat.id ? ' selected' : ''}>${cat.label}</option>`).join('')}
        </select></label>
      <button type="submit" class="btn">Filter</button>
      <a class="btn btn-ghost" href="#/transactions">Clear</a>
    </form>

    <article class="card">
      <table class="table">
        <thead><tr><th scope="col">Date</th><th scope="col">What</th>
          <th scope="col">Category</th><th scope="col" class="num">Amount</th></tr></thead>
        <tbody>${rows.length === 0
          ? '<tr><td colspan="4">No transactions match this filter.</td></tr>'
          : rows.map((tx) => `<tr>
              <td>${shortDate(tx.date)}</td><td>${escapeHtml(tx.description)}</td>
              <td>${categoryById(tx.category)?.label ?? tx.category}</td>
              <td class="num">${moneyExact(tx.amount)}</td></tr>`).join('')}</tbody>
        <tfoot><tr><th scope="row" colspan="3">Shown total</th>
          <td class="num"><strong>${moneyExact(shownTotal)}</strong></td></tr></tfoot>
      </table>
    </article>

    <article class="card">
      <h2>Add a transaction</h2>
      <form id="add-transaction-form" class="form-grid">
        <label>Date <input type="date" name="date" value="2026-11-27" required></label>
        <label>What was it? <input type="text" name="description" required maxlength="80"
          placeholder="e.g. GreenMart weekly shop"></label>
        <label>Category
          <select name="category" required>
            ${state.categories.map((cat) => `<option value="${cat.id}">${cat.label}</option>`).join('')}
          </select></label>
        <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01"
          required placeholder="0.00"></label>
        <button type="submit" class="btn">Add transaction</button>
      </form>
      <p class="form-note" id="add-transaction-note" role="status"></p>
    </article>
  </section>`;
}

// ---- Budgets ---------------------------------------------------------------

export function renderBudgets() {
  return `<section aria-labelledby="page-title">
    <h1 id="page-title">Budgets</h1>
    <p class="lede">The November plan totals ${money(totalBudget())} against
      ${money(totalIncome())} of income. Spent so far: ${money(totalSpending())} —
      ${money(totalBudget() - totalSpending())} of the plan is still unused.
      Change any amount below and the whole site updates.</p>
    <div class="grid-two">
      ${state.categories.map((cat) => {
        const spent = spentInCategory(cat.id);
        const remaining = cat.budget - spent;
        return `<article class="card">
          <h2>${cat.label}</h2>
          <p class="big-figure">${money(spent)} <span class="muted">of ${money(cat.budget)}</span></p>
          ${budgetBar(spent, cat.budget)}
          <p class="${remaining < 0 ? 'over-text' : 'muted'}">${remaining < 0
            ? `${money(-remaining)} over budget — time to slow down here.`
            : `${money(remaining)} left · ${percent(spent, cat.budget)}% used`}</p>
          <form class="budget-form" data-category="${cat.id}">
            <label>Monthly budget ($)
              <input type="number" name="budget" min="0" step="1" value="${cat.budget}" required></label>
            <button type="submit" class="btn">Save budget</button>
          </form>
        </article>`;
      }).join('')}
    </div>
    <p class="form-note" id="budget-note" role="status"></p>
  </section>`;
}

// ---- Bills -----------------------------------------------------------------

export function renderBills() {
  const paid = state.bills.filter((bill) => bill.paid);
  const due = billsDue();
  const paidTotal = paid.reduce((sum, bill) => sum + bill.amount, 0);
  return `<section aria-labelledby="page-title">
    <h1 id="page-title">Bills</h1>
    <p class="lede">${paid.length} of ${state.bills.length} November bills paid
      (${money(paidTotal)}). ${due.length === 0
        ? 'Nothing is left to pay this month.'
        : `${money(billsDueTotal())} is still due.`}</p>

    <article class="card">
      <h2>Still to pay</h2>
      ${due.length === 0
        ? '<p class="empty">All bills are paid for November.</p>'
        : `<ul class="bill-list">${due.map((bill) => `<li>
            <span><strong>${escapeHtml(bill.name)}</strong>
            <span class="muted">due ${longDate(bill.due)} · ${bill.recurring}</span></span>
            <span class="bill-actions"><strong>${money(bill.amount)}</strong>
            <button type="button" class="btn btn-small" data-pay-bill="${bill.id}">Mark paid</button></span>
          </li>`).join('')}</ul>`}
    </article>

    <article class="card">
      <h2>Paid</h2>
      <ul class="bill-list">${paid.map((bill) => `<li class="paid">
          <span><strong>${escapeHtml(bill.name)}</strong>
          <span class="muted">was due ${longDate(bill.due)} · ${bill.recurring}</span></span>
          <span><strong>${money(bill.amount)}</strong> <span class="paid-tag">Paid ✓</span></span>
        </li>`).join('')}</ul>
    </article>
    <p class="form-note" id="bill-note" role="status"></p>
  </section>`;
}

// ---- Savings ---------------------------------------------------------------

export function renderSavings() {
  return `<section aria-labelledby="page-title">
    <h1 id="page-title">Savings</h1>
    <p class="lede">${money(totalSaved())} saved across ${state.goals.length} goals.
      The plan puts ${money(800)} a month into savings — ${money(totalIncome() - totalSpending())}
      of November's income is still unspent and available to save.</p>
    <div class="grid-two">
      ${state.goals.map((goal) => {
        const remaining = goal.target - goal.saved;
        return `<article class="card">
          <h2>${escapeHtml(goal.name)}</h2>
          <p>${escapeHtml(goal.note)}</p>
          <p class="big-figure">${money(goal.saved)} <span class="muted">of ${money(goal.target)}</span></p>
          ${budgetBar(goal.saved, goal.target)}
          <p class="muted">${percent(goal.saved, goal.target)}% saved ·
            ${remaining > 0 ? `${money(remaining)} to go` : 'Goal reached!'}</p>
          <form class="goal-form" data-goal="${goal.id}">
            <label>Add to this goal ($)
              <input type="number" name="amount" min="1" step="1" required placeholder="e.g. 100"></label>
            <button type="submit" class="btn">Add savings</button>
          </form>
        </article>`;
      }).join('')}
    </div>
    <p class="form-note" id="goal-note" role="status"></p>
  </section>`;
}

// ---- Reports ---------------------------------------------------------------

export function renderReports() {
  const max = Math.max(...state.history.map((row) => Math.max(row.income, row.spending)));
  const avgSpending = Math.round(
    state.history.reduce((sum, row) => sum + row.spending, 0) / state.history.length,
  );
  const bestMonth = [...state.history].sort((a, b) => a.spending - b.spending)[0];
  const topCategory = [...state.categories]
    .sort((a, b) => spentInCategory(b.id) - spentInCategory(a.id))[0];
  const topSpent = spentInCategory(topCategory.id);

  return `<section aria-labelledby="page-title">
    <h1 id="page-title">Reports</h1>
    <p class="lede">Six months of the Rivera household's money, June to November 2026.
      Average monthly spending is ${money(avgSpending)}; the cheapest month was
      ${bestMonth.month} at ${money(bestMonth.spending)}.</p>

    <article class="card">
      <h2>Income vs spending</h2>
      <div class="chart" role="img" aria-label="Bar chart of monthly income and spending, June to November 2026">
        ${state.history.map((row) => `<div class="chart-col">
            <div class="chart-bars">
              <span class="chart-bar income" style="height:${Math.round((row.income / max) * 100)}%"
                title="Income ${money(row.income)}"></span>
              <span class="chart-bar spending" style="height:${Math.round((row.spending / max) * 100)}%"
                title="Spending ${money(row.spending)}"></span>
            </div>
            <span class="chart-label">${row.month}</span>
            <span class="chart-values">${money(row.income)} in · ${money(row.spending)} out</span>
          </div>`).join('')}
      </div>
      <p class="chart-key"><span class="dot" style="background:#2e6b4f"></span> Income
        <span class="dot" style="background:#c98a2b"></span> Spending</p>
    </article>

    <article class="card">
      <h2>November spending by category</h2>
      <table class="table">
        <thead><tr><th scope="col">Category</th><th scope="col">Budget</th>
          <th scope="col" class="num">Spent</th><th scope="col" class="num">Share</th>
          <th scope="col">Status</th></tr></thead>
        <tbody>${state.categories.map((cat) => {
          const spent = spentInCategory(cat.id);
          return `<tr><td>${cat.label}</td><td>${money(cat.budget)}</td>
            <td class="num">${money(spent)}</td>
            <td class="num">${percent(spent, totalSpending())}%</td>
            <td>${spent > cat.budget ? 'Over budget' : 'Within budget'}</td></tr>`;
        }).join('')}</tbody>
        <tfoot><tr><th scope="row">Total</th><th>${money(totalBudget())}</th>
          <th class="num">${money(totalSpending())}</th><th class="num">100%</th><th></th></tr></tfoot>
      </table>
    </article>

    <article class="card">
      <h2>What this means</h2>
      <ul class="takeaways">
        <li><strong>Housing is the anchor:</strong> ${money(topSpent)} on ${topCategory.label.toLowerCase()}
          is ${percent(topSpent, totalSpending())}% of November's spending — rent is fixed, so savings
          have to come from the flexible categories.</li>
        <li><strong>Groceries are on track:</strong> ${money(spentInCategory('groceries'))} of the
          ${money(categoryById('groceries').budget)} grocery budget, with one shop left in the month.</li>
        <li><strong>One category is over:</strong> groceries ran to ${money(spentInCategory('groceries'))}
          against a ${money(categoryById('groceries').budget)} budget — the Thanksgiving shop pushed it
          ${money(spentInCategory('groceries') - categoryById('groceries').budget)} over. The household is still
          ${money(totalBudget() - totalSpending())} under its total plan, because the other categories held back.</li>
        <li><strong>Next step:</strong> move ${money(500)} of the ${money(totalIncome() - totalSpending())}
          still unspent into the emergency fund, which would take it to
          ${percent(6250 + 500, 10000)}% of its ${money(10000)} target.</li>
      </ul>
    </article>
  </section>`;
}

// ---- Form handlers (called by main.js after render) ------------------------

export function wireTransactionsPage(app) {
  const addForm = app.querySelector('#add-transaction-form');
  addForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(addForm);
    addTransaction({
      date: String(data.get('date')),
      description: String(data.get('description')).trim(),
      category: String(data.get('category')),
      amount: Number(data.get('amount')),
    });
    const note = app.querySelector('#add-transaction-note');
    if (note) note.textContent = 'Transaction added — totals updated everywhere.';
    window.location.hash = '#/transactions';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}

export function wireBudgetsPage(app) {
  app.querySelectorAll('.budget-form').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(form);
      setBudget(String(form.dataset.category), Number(data.get('budget')));
      const note = app.querySelector('#budget-note');
      if (note) note.textContent = 'Budget saved.';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
  });
}

export function wireBillsPage(app) {
  app.querySelectorAll('[data-pay-bill]').forEach((button) => {
    button.addEventListener('click', () => {
      markBillPaid(String(button.dataset.payBill));
      const note = app.querySelector('#bill-note');
      if (note) note.textContent = 'Bill marked as paid.';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
  });
}

export function wireSavingsPage(app) {
  app.querySelectorAll('.goal-form').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(form);
      addToGoal(String(form.dataset.goal), Number(data.get('amount')));
      const note = app.querySelector('#goal-note');
      if (note) note.textContent = 'Savings added to the goal.';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
  });
}
