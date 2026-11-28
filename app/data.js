// The Rivera household's starting figures for November 2026. Every amount
// is in US dollars. Categories, budgets, bills and goals are the household's
// own plan; transactions are the month's real spending so far (1–27 Nov).

export const HOUSEHOLD = {
  name: 'Rivera household',
  month: 'November 2026',
  members: ['Maya Rivera', 'Jordan Rivera'],
};

export const INCOME = [
  { source: 'Maya — salary (teaching)', amount: 3900, date: '2026-11-01' },
  { source: 'Jordan — salary (nursing)', amount: 2500, date: '2026-11-15' },
];

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', budget: 1850, color: '#2e6b4f' },
  { id: 'groceries', label: 'Groceries', budget: 650, color: '#4a9e6d' },
  { id: 'transport', label: 'Transport', budget: 380, color: '#c98a2b' },
  { id: 'utilities', label: 'Utilities', budget: 310, color: '#4f7fa8' },
  { id: 'dining', label: 'Dining out', budget: 220, color: '#b65c4e' },
  { id: 'health', label: 'Health', budget: 240, color: '#7a6aa8' },
  { id: 'kids', label: 'Kids & school', budget: 300, color: '#3f8f8a' },
  { id: 'fun', label: 'Entertainment', budget: 150, color: '#a86a9e' },
];

export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', description: 'Maple Apartments — rent', category: 'housing', amount: 1850 },
  { id: 't02', date: '2026-11-01', description: 'City Power — electricity', category: 'utilities', amount: 96 },
  { id: 't03', date: '2026-11-02', description: 'GreenMart weekly shop', category: 'groceries', amount: 142 },
  { id: 't04', date: '2026-11-03', description: 'Metro bus pass — Jordan', category: 'transport', amount: 85 },
  { id: 't05', date: '2026-11-05', description: 'Pharmacy — Maya prescription', category: 'health', amount: 48 },
  { id: 't06', date: '2026-11-06', description: 'GreenMart weekly shop', category: 'groceries', amount: 118 },
  { id: 't07', date: '2026-11-07', description: 'Pasta night — Trattoria Luna', category: 'dining', amount: 64 },
  { id: 't08', date: '2026-11-09', description: 'Fuel — Shell on 5th Ave', category: 'transport', amount: 52 },
  { id: 't09', date: '2026-11-10', description: 'Water bill — City Water', category: 'utilities', amount: 54 },
  { id: 't10', date: '2026-11-12', description: 'School lunches — Leo & Ana', category: 'kids', amount: 76 },
  { id: 't11', date: '2026-11-13', description: 'GreenMart weekly shop', category: 'groceries', amount: 131 },
  { id: 't12', date: '2026-11-14', description: 'Internet — NorthLink 300', category: 'utilities', amount: 69 },
  { id: 't13', date: '2026-11-15', description: 'Cinema — family movie night', category: 'fun', amount: 58 },
  { id: 't14', date: '2026-11-17', description: 'Dentist check-up — Ana', category: 'health', amount: 120 },
  { id: 't15', date: '2026-11-18', description: 'GreenMart weekly shop', category: 'groceries', amount: 127 },
  { id: 't16', date: '2026-11-19', description: 'Fuel — Shell on 5th Ave', category: 'transport', amount: 47 },
  { id: 't17', date: '2026-11-20', description: 'School books — Leo', category: 'kids', amount: 89 },
  { id: 't18', date: '2026-11-21', description: 'Takeaway — Siam Kitchen', category: 'dining', amount: 43 },
  { id: 't19', date: '2026-11-23', description: 'GreenMart weekly shop', category: 'groceries', amount: 139 },
  { id: 't20', date: '2026-11-24', description: 'Gym — family membership', category: 'health', amount: 65 },
  { id: 't21', date: '2026-11-25', description: 'Board games — rainy weekend', category: 'fun', amount: 42 },
  { id: 't22', date: '2026-11-26', description: 'GreenMart — Thanksgiving shop', category: 'groceries', amount: 96 },
  { id: 't23', date: '2026-11-27', description: 'Fuel — Shell on 5th Ave', category: 'transport', amount: 44 },
];

export const BILLS = [
  { id: 'b1', name: 'Rent — Maple Apartments', amount: 1850, due: '2026-11-01', paid: true, recurring: 'Monthly' },
  { id: 'b2', name: 'Electricity — City Power', amount: 96, due: '2026-11-01', paid: true, recurring: 'Monthly' },
  { id: 'b3', name: 'Water — City Water', amount: 54, due: '2026-11-10', paid: true, recurring: 'Monthly' },
  { id: 'b4', name: 'Internet — NorthLink 300', amount: 69, due: '2026-11-14', paid: true, recurring: 'Monthly' },
  { id: 'b5', name: 'Mobile — two lines, NorthLink', amount: 88, due: '2026-11-20', paid: true, recurring: 'Monthly' },
  { id: 'b6', name: 'Home insurance — SafeHome', amount: 142, due: '2026-11-25', paid: true, recurring: 'Monthly' },
  { id: 'b7', name: 'Car insurance — SafeDrive', amount: 118, due: '2026-11-28', paid: false, recurring: 'Monthly' },
  { id: 'b8', name: 'Streaming — family plan', amount: 16, due: '2026-11-30', paid: false, recurring: 'Monthly' },
];

export const SAVINGS_GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 10000, saved: 6250, note: 'Six months of essentials, kept in a separate account.' },
  { id: 'g2', name: 'Summer holiday — coast trip', target: 2500, saved: 1100, note: 'Train tickets, a cottage for a week, and ice cream money.' },
  { id: 'g3', name: 'New family car', target: 8000, saved: 2100, note: 'Replacing the 2012 hatchback before next winter.' },
];

export const MONTHLY_HISTORY = [
  { month: 'Jun 2026', income: 6400, spending: 4680 },
  { month: 'Jul 2026', income: 6400, spending: 5120 },
  { month: 'Aug 2026', income: 6550, spending: 5390 },
  { month: 'Sep 2026', income: 6400, spending: 4760 },
  { month: 'Oct 2026', income: 6400, spending: 4890 },
  { month: 'Nov 2026', income: 6400, spending: 3655 },
];

// November's spending above is the sum of the transactions listed here
// (3,655), so the reports page and the dashboard always agree.
