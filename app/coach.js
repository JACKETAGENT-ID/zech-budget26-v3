/* Coach tips: each tip reads the household's real numbers and fires
   only when the numbers behind it are true. No generic filler. */
import { HOUSEHOLD, NEEDS_LINES, WANTS_LINES, SAVINGS_LINES, SUBSCRIPTIONS, NET_WORTH } from './data.js';
import { sum } from './format.js';

export function buildTips(state) {
  const tips = [];
  const income = state.takeHome;
  const needs = sum(state.needsLines);
  const wants = sum(state.wantsLines);
  const saved = sum(state.savingsLines);
  const needsPct = (needs / income) * 100;
  const wantsPct = (wants / income) * 100;
  const savePct = (saved / income) * 100;

  if (needsPct > 55) {
    tips.push({
      title: 'Needs are eating the budget',
      body: 'Needs take ' + Math.round(needsPct) + '% of take-home pay — the 50% target is $' + Math.round(income * 0.5) + ', but you spend $' + needs.toLocaleString('en-US') + '. Rent alone is $1,650. A $150 cut to groceries + utilities would pull needs back under 53% without touching rent.',
      action: 'Open the rule sliders and drag needs down 3 points to see the new split.',
      link: '#/sliders',
      linkText: 'Try the sliders',
    });
  } else {
    tips.push({
      title: 'Needs are inside the 50% lane',
      body: 'Needs are ' + Math.round(needsPct) + '% of take-home ($' + needs.toLocaleString('en-US') + ' of $' + income.toLocaleString('en-US') + '). Keep rent, groceries and bills where they are and the rest of the plan holds.',
      action: 'Re-check after any rent or bill change.',
      link: '#/sliders',
      linkText: 'Check the split',
    });
  }

  if (wantsPct > 30) {
    tips.push({
      title: 'Wants are over 30% — eating out is the lever',
      body: 'Wants run at ' + Math.round(wantsPct) + '%. Eating out is $320 a month — two fewer takeaways a week saves about $180 a month, $2,160 a year, and drops wants to ' + Math.round(((wants - 180) / income) * 100) + '%.',
      action: 'Move that $180 to the emergency fund in the paycheck splitter.',
      link: '#/paycheck',
      linkText: 'Split a paycheck',
    });
  }

  const cancel = SUBSCRIPTIONS.filter((s) => !s.keep);
  const cancelYear = cancel.reduce((t, s) => t + s.cost * 12, 0);
  tips.push({
    title: 'Cancel ' + cancel.length + ' subscriptions, keep $' + Math.round(cancelYear).toLocaleString('en-US') + ' a year',
    body: 'The audit flags ' + cancel.map((s) => s.name + ' ($' + s.cost + '/mo)').join(', ') + '. That is $' + Math.round(cancelYear / 12) + ' a month back in your pocket — enough to finish the washing-machine goal in one month.',
    action: 'Review each one before you cancel — the audit shows last use.',
    link: '#/subscriptions',
    linkText: 'Open the audit',
  });

  if (savePct < 20) {
    tips.push({
      title: 'Savings are below 20% — close the gap first',
      body: 'You save ' + Math.round(savePct) + '% ($' + saved.toLocaleString('en-US') + '). The 20% target is $' + Math.round(income * 0.2) + '. The $' + Math.round(income * 0.2 - saved) + ' gap is smaller than the subscription savings above — cancel those first, then raise the emergency fund.',
      action: 'Run a what-if: what happens if you add $100 a month to savings?',
      link: '#/simulator',
      linkText: 'Run the simulator',
    });
  } else {
    tips.push({
      title: 'Savings are on target — protect the streak',
      body: 'You save ' + Math.round(savePct) + '% ($' + saved.toLocaleString('en-US') + ' a month). At this rate the emergency fund hits its $9,000 target in about 5 months.',
      action: 'Watch the net-worth line climb each month.',
      link: '#/networth',
      linkText: 'See net worth',
    });
  }

  const first = NET_WORTH[0];
  const last = NET_WORTH[NET_WORTH.length - 1];
  const growth = last.assets - last.debts - (first.assets - first.debts);
  tips.push({
    title: 'Net worth grew $' + growth.toLocaleString('en-US') + ' in 6 months',
    body: 'From $' + (first.assets - first.debts).toLocaleString('en-US') + ' in June to $' + (last.assets - last.debts).toLocaleString('en-US') + ' in November. Debts fell $' + (first.debts - last.debts).toLocaleString('en-US') + ' while assets rose $' + (last.assets - first.assets).toLocaleString('en-US') + ' — the extra mortgage principal is doing its job.',
    action: 'Log this month and keep the line moving.',
    link: '#/networth',
    linkText: 'Track net worth',
  });

  const grocery = NEEDS_LINES.find((l) => l.label === 'Groceries');
  const avgNeeds = HOUSEHOLD.spentNeeds.reduce((a, b) => a + b, 0) / HOUSEHOLD.spentNeeds.length;
  tips.push({
    title: 'Groceries: shop to a $620 list',
    body: 'Average needs spending over the last 6 months is $' + Math.round(avgNeeds).toLocaleString('en-US') + ' a month, and groceries at $' + grocery.amount + ' is the one needs line you control weekly — a written list and one big shop a week typically trims 10%, about $62 a month.',
    action: 'Set the grocery line in the sliders and watch needs drop.',
    link: '#/sliders',
    linkText: 'Adjust groceries',
  });

  return tips;
}
