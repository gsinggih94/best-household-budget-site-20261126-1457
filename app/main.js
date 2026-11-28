// Hash router and page wiring. Routes: #/ (dashboard), #/transactions,
// #/budgets, #/bills, #/savings, #/reports. The transactions page can carry
// a query string, e.g. #/transactions?category=groceries&query=greenmart.

import {
  renderBills,
  renderBudgets,
  renderDashboard,
  renderReports,
  renderSavings,
  renderTransactions,
  wireBillsPage,
  wireBudgetsPage,
  wireSavingsPage,
  wireTransactionsPage,
} from './views.js';

const app = document.getElementById('app');

const ROUTES = {
  '': { render: renderDashboard, title: 'Dashboard' },
  transactions: { render: renderTransactions, title: 'Transactions' },
  budgets: { render: renderBudgets, title: 'Budgets' },
  bills: { render: renderBills, title: 'Bills' },
  savings: { render: renderSavings, title: 'Savings' },
  reports: { render: renderReports, title: 'Reports' },
};

function parseHash() {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [path, queryString] = raw.split('?');
  return { path, params: new URLSearchParams(queryString ?? '') };
}

function render() {
  const { path, params } = parseHash();
  const route = ROUTES[path] ?? ROUTES[''];
  const filter = {
    category: params.get('category') ?? 'all',
    query: params.get('query') ?? '',
  };

  app.innerHTML = path === 'transactions' ? route.render(filter) : route.render();
  document.title = `NestEgg · ${route.title} — Household Budget`;

  document.querySelectorAll('[data-nav]').forEach((link) => {
    const target = link.getAttribute('href').replace(/^#\/?/, '');
    const isCurrent = target === path || (target === '' && path === '');
    link.classList.toggle('active', isCurrent);
    if (isCurrent) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  if (path === 'transactions') {
    wireTransactionsPage(app);
    const filterForm = app.querySelector('#filter-form');
    filterForm?.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(filterForm);
      const next = new URLSearchParams();
      const category = String(data.get('category'));
      const query = String(data.get('query')).trim();
      if (category && category !== 'all') next.set('category', category);
      if (query) next.set('query', query);
      const suffix = next.toString();
      window.location.hash = `#/transactions${suffix ? `?${suffix}` : ''}`;
    });
  }
  if (path === 'budgets') wireBudgetsPage(app);
  if (path === 'bills') wireBillsPage(app);
  if (path === 'savings') wireSavingsPage(app);
}

window.addEventListener('hashchange', render);
render();
