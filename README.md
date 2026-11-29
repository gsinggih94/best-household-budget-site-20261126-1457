# NestEgg — Household Budget

![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)
![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/gsinggih94/best-household-budget-site-20261126-1457/rank.svg)
![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/gsinggih94/best-household-budget-site-20261126-1457/reward.svg)

Built for the [Make the best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457) bounty on make.fun.

Make the best household budget site: a working household budget planner for
the Rivera family that runs entirely from static files in a browser, on a
desktop and on a phone, with no network request.

## What it is

NestEgg is a single-page household budget site under `app/`:

- **Dashboard** (`#/`) — the month at a glance: income, spending, savings and
  what is left, a spending-by-category chart, budget progress, bills due soon
  and savings goals.
- **Transactions** (`#/transactions`) — every transaction for November 2026,
  searchable and filterable by category, with a working add-transaction form.
  Adding a transaction updates the totals everywhere at once.
- **Budgets** (`#/budgets`) — a monthly budget for each spending category with
  spent-vs-planned bars; budget amounts are editable in place.
- **Bills** (`#/bills`) — recurring household bills with due dates and amounts;
  each bill can be marked paid, which moves it out of the amount still due.
- **Savings** (`#/savings`) — savings goals with progress bars; contributions
  can be added to any goal.
- **Reports** (`#/reports`) — a six-month income-vs-spending comparison and a
  category breakdown with plain-language takeaways.

All figures are real, editable state held in the browser (kept in
`localStorage` when the browser allows it, otherwise in memory for the
session). Nothing is a placeholder and every button does what it says.

## How to run it

No build step and no install. Serve `app/` with any static server — the
included one is the simplest way:

```sh
node serve.ts
# then open http://localhost:8080
```

or open `app/index.html` directly in a browser. Node 22 is required for
`main.ts`.

## How the entry is handed in

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
into the output directory and writes `dossier.json` with the kit's
`vendor/makefun-frontend.ts` library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`screenshots/` holds four real renders of the site taken in headless Chrome
(desktop dashboard, transactions, budgets, and a 390 × 844 phone view);
`shots.json` records which view each screenshot shows.

## Files

| File | Job |
| --- | --- |
| `main.ts` | Entry point: copies the site and writes the dossier |
| `serve.ts` | Tiny static server for local testing |
| `app/index.html` | The single page: shell, navigation and mount point |
| `app/style.css` | All of the site's styling, including the phone layout |
| `app/data.js` | The household's starting figures for November 2026 |
| `app/format.js` | Money, date and percent formatting helpers |
| `app/state.js` | The budget state: load, save, add, edit, mark paid |
| `app/views.js` | One render function per page |
| `app/main.js` | Hash router and form wiring |
| `vendor/makefun-frontend.ts` | The kit's dossier library, unchanged |
