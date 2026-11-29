/* One render function per page. Each returns HTML with real figures;
   main.js wires the controls after the HTML lands. */
import { HOUSEHOLD, GOALS } from './data.js';
import { money, moneyCents, pct, splitBudget, drift, driftLabel, sum } from './format.js';

function bucketCard(name, color, target, actual, income, lines) {
  const actualPct = (actual / income) * 100;
  const d = drift(actualPct, target);
  const rows = lines.map((l) => '<li><span>' + l.label + '</span><b>' + money(l.amount) + '</b></li>').join('');
  return '<section class="bucket" style="--bc:' + color + '">'
    + '<h3>' + name + '</h3>'
    + '<p class="big">' + money(actual) + '<span> / mo · ' + pct(actualPct) + '</span></p>'
    + '<p class="target">Target ' + target + '% (' + money((income * target) / 100) + ') — ' + driftLabel(d) + '</p>'
    + '<div class="bar"><i style="width:' + Math.min(100, actualPct) + '%"></i></div>'
    + '<ul class="lines">' + rows + '</ul></section>';
}

export function homeView(s) {
  const target = splitBudget(s.takeHome, s.rule);
  const needs = sum(s.needsLines);
  const wants = sum(s.wantsLines);
  const saved = sum(s.savingsLines);
  const goals = GOALS.map((g) => {
    const p = Math.round((g.saved / g.target) * 100);
    return '<li><span>' + g.name + '</span><div class="bar small"><i style="width:' + p + '%"></i></div><b>' + money(g.saved) + ' of ' + money(g.target) + ' · ' + p + '%</b></li>';
  }).join('');
  const verdict = needs / s.takeHome > 0.55
    ? 'Needs are running hot at ' + pct((needs / s.takeHome) * 100) + '. The fastest fix is the subscription audit — it frees $111 a month without touching rent or groceries.'
    : 'All three buckets sit inside their lanes. Needs ' + pct((needs / s.takeHome) * 100) + ', wants ' + pct((wants / s.takeHome) * 100) + ', savings ' + pct((saved / s.takeHome) * 100) + '. Keep the streak going.';
  return '<section class="hero"><div>'
    + '<p class="kicker">The Alvarez household · Maya + Tom, two kids</p>'
    + '<h1>Your money, split 50 / 30 / 20 — and actually working.</h1>'
    + '<p class="lede">Take-home pay <strong>' + money(s.takeHome) + ' a month</strong>. Needs get ' + money(target.needs) + ', wants get ' + money(target.wants) + ', savings and debt payoff get ' + money(target.savings) + '. Every tool below recomputes from these same numbers.</p>'
    + '<p class="verdict"><strong>Coach verdict:</strong> ' + verdict + '</p>'
    + '<p class="cta-row"><a class="btn" href="#/sliders">Adjust the rule</a><a class="btn ghost" href="#/simulator">What if pay rises?</a></p>'
    + '</div><div class="donut-wrap"><canvas id="donut" width="300" height="300" aria-label="Donut chart of the 50 30 20 split"></canvas>'
    + '<ul class="legend"><li><i style="background:#0f766e"></i>Needs ' + money(target.needs) + '</li><li><i style="background:#d97706"></i>Wants ' + money(target.wants) + '</li><li><i style="background:#1d4ed8"></i>Savings ' + money(target.savings) + '</li></ul></div></section>'
    + '<section class="grid3">'
    + bucketCard('Needs', '#0f766e', s.rule.needs, needs, s.takeHome, s.needsLines)
    + bucketCard('Wants', '#d97706', s.rule.wants, wants, s.takeHome, s.wantsLines)
    + bucketCard('Savings & debt', '#1d4ed8', s.rule.savings, saved, s.takeHome, s.savingsLines)
    + '</section>'
    + '<section class="panel"><h2>Last 6 months — what actually left the account</h2>'
    + '<p class="sub">Needs, wants and savings stacked per month. November: $' + (HOUSEHOLD.spentNeeds[5] + HOUSEHOLD.spentWants[5] + HOUSEHOLD.spentSaved[5]).toLocaleString('en-US') + ' out, $' + HOUSEHOLD.spentSaved[5].toLocaleString('en-US') + ' of it saved.</p>'
    + '<canvas id="bars" class="bars" width="640" height="260" aria-label="Bar chart of monthly spending"></canvas></section>'
    + '<section class="panel"><h2>Savings goals</h2><ul class="goals">' + goals + '</ul></section>'
    + '<section class="panel"><h2>Every tool in one place</h2><div class="toolgrid">'
    + '<a href="#/sliders"><b>Rule sliders</b><span>Drag the 50/30/20 split and watch every figure move.</span></a>'
    + '<a href="#/simulator"><b>What-if simulator</b><span>Raise, bonus or rent change — see the effect in a year.</span></a>'
    + '<a href="#/paycheck"><b>Paycheck splitter</b><span>Assign each $2,925 paycheck across the buckets.</span></a>'
    + '<a href="#/subscriptions"><b>Subscription audit</b><span>3 cancel candidates worth $1,334 a year.</span></a>'
    + '<a href="#/networth"><b>Net-worth tracker</b><span>$26,800 in June to $37,150 in November.</span></a>'
    + '<a href="#/tips"><b>Coach tips</b><span>Advice that reads your actual numbers.</span></a>'
    + '</div></section>';
}

export function slidersView(s) {
  const target = splitBudget(s.takeHome, s.rule);
  const lineEditor = (lines, key) => lines.map((l, i) =>
    '<label class="line-edit"><span>' + l.label + '</span>$<input type="number" min="0" step="5" value="' + l.amount + '" data-lines="' + key + '" data-idx="' + i + '" aria-label="' + l.label + ' amount"></label>').join('');
  return '<section class="panel"><h1>Rule sliders — make the 50/30/20 yours</h1>'
    + '<p class="lede">Drag a slider and every amount on this page re-computes instantly. Savings always takes what is left, so the three always add to 100%.</p>'
    + '<label class="income">Monthly take-home pay $ <input type="number" id="incomeInput" min="500" step="50" value="' + s.takeHome + '"></label>'
    + '<div class="sliders">'
    + sliderRow('needs', 'Needs', s.rule.needs, '#0f766e', target.needs)
    + sliderRow('wants', 'Wants', s.rule.wants, '#d97706', target.wants)
    + '<div class="slider-row"><div class="slider-head"><b>Savings &amp; debt</b><span id="savePct">' + s.rule.savings + '%</span></div><div class="bar"><i style="width:' + s.rule.savings + '%;background:#1d4ed8"></i></div><p class="slider-amt" id="saveAmt">' + money(target.savings) + ' a month — the remainder</p></div>'
    + '</div>'
    + '<p class="verdict" id="sliderVerdict">' + sliderVerdict(s) + '</p></section>'
    + '<section class="panel"><h2>Where the money actually goes</h2>'
    + '<p class="sub">Edit any line — the bucket totals and the verdict update at once.</p>'
    + '<div class="grid3">'
    + '<div><h3>Needs — ' + money(sum(s.needsLines)) + '</h3>' + lineEditor(s.needsLines, 'needsLines') + '</div>'
    + '<div><h3>Wants — ' + money(sum(s.wantsLines)) + '</h3>' + lineEditor(s.wantsLines, 'wantsLines') + '</div>'
    + '<div><h3>Savings — ' + money(sum(s.savingsLines)) + '</h3>' + lineEditor(s.savingsLines, 'savingsLines') + '</div>'
    + '</div></section>';
}

function sliderRow(key, label, val, color, amount) {
  return '<div class="slider-row"><div class="slider-head"><label for="sl-' + key + '"><b>' + label + '</b></label><span id="' + key + 'Pct">' + val + '%</span></div>'
    + '<input type="range" id="sl-' + key + '" min="20" max="70" step="1" value="' + val + '" data-slider="' + key + '" aria-label="' + label + ' percent">'
    + '<p class="slider-amt" id="' + key + 'Amt">' + money(amount) + ' a month</p></div>';
}

export function sliderVerdict(s) {
  const needs = sum(s.needsLines);
  const wants = sum(s.wantsLines);
  const saved = sum(s.savingsLines);
  const parts = [];
  parts.push('Needs ' + pct((needs / s.takeHome) * 100) + ' vs ' + s.rule.needs + '% target');
  parts.push('wants ' + pct((wants / s.takeHome) * 100) + ' vs ' + s.rule.wants + '% target');
  parts.push('savings ' + pct((saved / s.takeHome) * 100) + ' vs ' + s.rule.savings + '% target');
  const gap = s.takeHome - needs - wants - saved;
  if (gap > 0) parts.push('and $' + gap.toLocaleString('en-US') + ' a month is still unassigned — give it a job in the paycheck splitter.');
  else if (gap < 0) parts.push('and you are $' + Math.abs(gap).toLocaleString('en-US') + ' a month OVER income — trim wants first.');
  else parts.push('and every dollar has a job.');
  return 'Coach: ' + parts.join('; ') + '.';
}

export function simulatorView(s) {
  const w = s.whatif;
  const newIncome = s.takeHome + w.raise + w.rentChange;
  const t0 = splitBudget(s.takeHome, s.rule);
  const t1 = splitBudget(newIncome, s.rule);
  const bonusYear = w.bonus;
  const rows = [
    ['Monthly take-home', money(s.takeHome), money(newIncome)],
    ['Needs (' + s.rule.needs + '%)', money(t0.needs), money(t1.needs)],
    ['Wants (' + s.rule.wants + '%)', money(t0.wants), money(t1.wants)],
    ['Savings (' + s.rule.savings + '%)', money(t0.savings), money(t1.savings)],
    ['Savings in a year', money(t0.savings * 12), money(t1.savings * 12 + bonusYear)],
  ].map((r) => '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td><b>' + r[2] + '</b></td></tr>').join('');
  const extra = (t1.savings - t0.savings) * 12 + bonusYear;
  return '<section class="panel"><h1>What-if simulator</h1>'
    + '<p class="lede">Play with the future before it happens. Every change re-computes the buckets below — nothing here touches your real budget until you say so.</p>'
    + '<div class="grid3">'
    + '<label class="sim-box">Monthly pay rise $<input type="number" id="wiRaise" min="0" step="50" value="' + w.raise + '"><span>e.g. $300 — a 5% rise on $5,850</span></label>'
    + '<label class="sim-box">One-off bonus $<input type="number" id="wiBonus" min="0" step="100" value="' + w.bonus + '"><span>goes straight to savings</span></label>'
    + '<label class="sim-box">Rent change $/mo<input type="number" id="wiRent" step="50" value="' + w.rentChange + '"><span>negative = cheaper rent, positive = dearer</span></label>'
    + '</div>'
    + '<table class="tbl"><thead><tr><th></th><th>Today</th><th>What-if</th></tr></thead><tbody>' + rows + '</tbody></table>'
    + '<p class="verdict">Coach: this scenario puts <strong>' + money(Math.max(0, extra)) + ' extra into savings over a year</strong>'
    + (extra >= 1200 ? ' — that alone finishes the $750 washing-machine goal and adds $' + Math.round(extra - 750) + ' to the emergency fund.' : ' — small, but it compounds: kept up for 3 years it is $' + Math.round(Math.max(0, extra) * 3).toLocaleString('en-US') + '.')
    + '</p></section>';
}

export function paycheckView(s) {
  const p = s.paycheck;
  const per = p.amount;
  const rows = p.alloc.map((a, i) =>
    '<tr><td>' + a.label + '</td><td>$<input type="number" min="0" step="5" value="' + a.amount + '" data-alloc="' + i + '" aria-label="' + a.label + ' per paycheck"></td><td>' + pct((a.amount / per) * 100) + '</td><td>' + money(a.amount * p.perMonth) + ' / mo</td></tr>').join('');
  const total = p.alloc.reduce((t, a) => t + a.amount, 0);
  const left = per - total;
  return '<section class="panel"><h1>Paycheck splitter</h1>'
    + '<p class="lede">Payday is twice a month: <strong>' + money(per) + ' per paycheck</strong>, ' + money(per * p.perMonth) + ' a month. Assign every dollar of the paycheck before it lands — the split below is the 50/30/20 rule applied to one paycheck.</p>'
    + '<label class="income">Paycheck amount $ <input type="number" id="payInput" min="100" step="25" value="' + per + '"></label>'
    + '<table class="tbl"><thead><tr><th>Bucket</th><th>Per paycheck</th><th>Share</th><th>Per month</th></tr></thead><tbody>' + rows + '</tbody></table>'
    + '<p class="verdict" id="payVerdict">' + (left === 0 ? 'Coach: every dollar of this paycheck has a job. $' + money(p.alloc[2].amount * p.perMonth) + ' a month flows to savings and debt.' : left > 0 ? 'Coach: $' + left + ' of this paycheck is still unassigned — put it to savings and the emergency fund finishes a month sooner.' : 'Coach: you assigned $' + Math.abs(left) + ' MORE than the paycheck — trim wants by that much.') + '</p></section>';
}

export function subscriptionsView(s) {
  const subs = s.subs;
  const active = subs.filter((x) => !x.cancelled);
  const monthly = active.reduce((t, x) => t + x.cost, 0);
  const cancelled = subs.filter((x) => x.cancelled);
  const savedMo = cancelled.reduce((t, x) => t + x.cost, 0);
  const rows = subs.map((x, i) =>
    '<tr class="' + (x.cancelled ? 'struck' : '') + '"><td><b>' + x.name + '</b><br><span class="muted">' + x.note + '</span></td>'
    + '<td>' + moneyCents(x.cost) + ' / mo</td><td>' + x.lastUsed + '</td>'
    + '<td>' + (x.keep ? '<span class="tag keep">Keep</span>' : '<span class="tag cut">Cancel candidate</span>') + '</td>'
    + '<td><button type="button" data-cancel="' + i + '">' + (x.cancelled ? 'Undo cancel' : 'Mark cancelled') + '</button></td></tr>').join('');
  return '<section class="panel"><h1>Subscription audit</h1>'
    + '<p class="lede">Eight subscriptions, <strong>' + moneyCents(subs.reduce((t, x) => t + x.cost, 0)) + ' a month</strong> all in. The coach flags anything unused for 30+ days or never opened. Mark a cancellation and the totals update.</p>'
    + '<p class="statline">Paying now <b>' + moneyCents(monthly) + ' / mo</b> · Cancelled so far <b>' + moneyCents(savedMo) + ' / mo</b> · <b>' + money(Math.round(savedMo * 12)) + ' a year back</b></p>'
    + '<table class="tbl"><thead><tr><th>Subscription</th><th>Cost</th><th>Last used</th><th>Coach says</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>'
    + '<p class="verdict">Coach: cancel all three flagged subscriptions (FitGym $39, MagazineBox $12.50, MealKit trial $59.90) and you keep <strong>$111.40 a month — $1,337 a year</strong>. That alone covers the holiday fund goal in under two years.</p></section>';
}

export function networthView(s) {
  const nw = s.netWorth;
  const latest = nw[nw.length - 1];
  const first = nw[0];
  const latestNW = latest.assets - latest.debts;
  const rows = nw.map((r) =>
    '<tr><td>' + r.month + '</td><td>' + money(r.assets) + '</td><td>' + money(r.debts) + '</td><td><b>' + money(r.assets - r.debts) + '</b></td></tr>').join('');
  return '<section class="panel"><h1>Net-worth tracker</h1>'
    + '<p class="lede">Assets minus debts, month by month. Net worth is <strong>' + money(latestNW) + '</strong> — up $' + (latestNW - (first.assets - first.debts)).toLocaleString('en-US') + ' since June, because debts fell $' + (first.debts - latest.debts).toLocaleString('en-US') + ' while assets grew $' + (latest.assets - first.assets).toLocaleString('en-US') + '.</p>'
    + '<canvas id="nwline" class="bars" width="640" height="240" aria-label="Line chart of net worth"></canvas>'
    + '<table class="tbl"><thead><tr><th>Month</th><th>Assets</th><th>Debts</th><th>Net worth</th></tr></thead><tbody>' + rows + '</tbody></table>'
    + '<form id="nwForm" class="nw-form"><h2>Log this month</h2>'
    + '<label>Month <input type="text" id="nwMonth" value="Dec" maxlength="9" required></label>'
    + '<label>Assets $ <input type="number" id="nwAssets" min="0" step="50" value="' + (latest.assets + 1400) + '" required></label>'
    + '<label>Debts $ <input type="number" id="nwDebts" min="0" step="50" value="' + (latest.debts - 400) + '" required></label>'
    + '<button type="submit">Add month</button></form>'
    + '<p class="verdict">Coach: at the current pace — about $' + Math.round((latestNW - (first.assets - first.debts)) / 5) + ' a month — net worth passes $40,000 in roughly ' + Math.max(1, Math.ceil((40000 - latestNW) / Math.max(1, Math.round((latestNW - (first.assets - first.debts)) / 5)))) + ' months.</p></section>';
}

export function tipsView(s, tips) {
  const cards = tips.map((t) =>
    '<article class="tip"><h2>' + t.title + '</h2><p>' + t.body + '</p><p><a class="btn ghost" href="' + t.link + '">' + t.linkText + '</a> <span class="muted">' + t.action + '</span></p></article>').join('');
  return '<section class="panel"><h1>Coach tips — written from your numbers</h1>'
    + '<p class="lede">Nothing generic: each tip below fires because a real figure on this site makes it true. Change a number anywhere and the tips change with it.</p>'
    + '<div class="tips">' + cards + '</div></section>';
}
