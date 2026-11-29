/* 50/30/20 Budget Coach — household data.
   One household, real figures: take-home pay, the three buckets,
   the subscriptions the audit checks, and twelve months of net worth. */
export const HOUSEHOLD = {
  name: 'The Alvarez household',
  members: 'Maya (teacher) + Tom (nurse), two kids, one dog',
  takeHome: 5850,
  months: ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
  spentNeeds: [2680, 2745, 2590, 2810, 2775, 2720],
  spentWants: [1420, 1650, 1290, 1510, 1380, 1460],
  spentSaved: [1750, 1455, 1970, 1530, 1695, 1670],
};

export const NEEDS_LINES = [
  { label: 'Rent', amount: 1650 },
  { label: 'Groceries', amount: 620 },
  { label: 'Utilities + internet', amount: 215 },
  { label: 'Transport + fuel', amount: 240 },
  { label: 'Insurance', amount: 200 },
];

export const WANTS_LINES = [
  { label: 'Eating out', amount: 420 },
  { label: 'Streaming + fun', amount: 195 },
  { label: 'Kids activities', amount: 310 },
  { label: 'Clothes + home bits', amount: 280 },
  { label: 'Weekend trips', amount: 350 },
  { label: 'Gifts + treats', amount: 200 },
];

export const SAVINGS_LINES = [
  { label: 'Emergency fund', amount: 500 },
  { label: 'Retirement (401k top-up)', amount: 400 },
  { label: 'Holiday fund', amount: 150 },
  { label: 'Extra mortgage principal', amount: 120 },
];

export const SUBSCRIPTIONS = [
  { name: 'StreamFlix Premium', cost: 22.99, per: 'mo', lastUsed: '3 days ago', keep: true, note: 'Family watches it every night.' },
  { name: 'MusicFlow Family', cost: 16.99, per: 'mo', lastUsed: 'yesterday', keep: true, note: 'Both kids use it daily.' },
  { name: 'CloudDrive 2 TB', cost: 9.99, per: 'mo', lastUsed: '2 weeks ago', keep: true, note: 'Photo backup for the whole family.' },
  { name: 'FitGym membership', cost: 39.00, per: 'mo', lastUsed: '41 days ago', keep: false, note: 'Nobody has gone in 6 weeks — cancel candidate.' },
  { name: 'MagazineBox', cost: 12.50, per: 'mo', lastUsed: 'never opened', keep: false, note: 'Three issues unread — cancel candidate.' },
  { name: 'GamePass Ultimate', cost: 19.99, per: 'mo', lastUsed: '5 days ago', keep: true, note: 'Tom + kids play most weekends.' },
  { name: 'MealKit trial', cost: 59.90, per: 'mo', lastUsed: 'expired trial', keep: false, note: 'Trial rolled into a paid plan — cancel candidate.' },
  { name: 'NewsDaily digital', cost: 8.00, per: 'mo', lastUsed: 'yesterday', keep: true, note: 'Maya reads it every morning.' },
];

export const NET_WORTH = [
  { month: 'Jun', assets: 48200, debts: 21400 },
  { month: 'Jul', assets: 49850, debts: 20900 },
  { month: 'Aug', assets: 51300, debts: 20150 },
  { month: 'Sep', assets: 52100, debts: 19800 },
  { month: 'Oct', assets: 53900, debts: 19250 },
  { month: 'Nov', assets: 55750, debts: 18600 },
];

export const GOALS = [
  { name: 'Emergency fund — 3 months', target: 9000, saved: 6150 },
  { name: 'Summer holiday in July', target: 2400, saved: 1710 },
  { name: 'New washing machine', target: 750, saved: 690 },
];
