/* Router + state + control wiring for the Budget Coach.
   One state object; every control edits it and re-renders its page,
   so figures can never drift out of sync. */
import { HOUSEHOLD, NEEDS_LINES, WANTS_LINES, SAVINGS_LINES, SUBSCRIPTIONS, NET_WORTH } from './data.js';
import { drawDonut, drawBars, drawLine, COLORS } from './charts.js';
import { splitBudget } from './format.js';
import { buildTips } from './coach.js';
import { homeView, slidersView, simulatorView, paycheckView, subscriptionsView, networthView, tipsView, sliderVerdict } from './views.js';

const state = {
  takeHome: HOUSEHOLD.takeHome,
  rule: { needs: 50, wants: 30, savings: 20 },
  needsLines: NEEDS_LINES.map((l) => ({ ...l })),
  wantsLines: WANTS_LINES.map((l) => ({ ...l })),
  savingsLines: SAVINGS_LINES.map((l) => ({ ...l })),
  subs: SUBSCRIPTIONS.map((s) => ({ ...s, cancelled: false })),
  netWorth: NET_WORTH.map((r) => ({ ...r })),
  whatif: { raise: 300, bonus: 1200, rentChange: 0 },
  paycheck: {
    amount: 2925,
    perMonth: 2,
    alloc: [
      { label: 'Needs', amount: 1463 },
      { label: 'Wants', amount: 877 },
      { label: 'Savings & debt', amount: 585 },
    ],
  },
};

const view = document.getElementById('view');

const routes = {
  '': homeView,
  sliders: slidersView,
  simulator: simulatorView,
  paycheck: paycheckView,
  subscriptions: subscriptionsView,
  networth: networthView,
  tips: (s) => tipsView(s, buildTips(s)),
};

function render() {
  const route = location.hash.replace(/^#\/?/, '').split('?')[0];
  const fn = routes[route] || homeView;
  view.innerHTML = fn(state);
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('data-nav') === (route || 'home'));
  });
  mount(route);
  window.scrollTo(0, 0);
}

function mount(route) {
  if (route === '' || route === undefined) {
    const donut = document.getElementById('donut');
    if (donut) {
      const t = splitBudget(state.takeHome, state.rule);
      drawDonut(donut, [
        { value: t.needs, color: COLORS.needs },
        { value: t.wants, color: COLORS.wants },
        { value: t.savings, color: COLORS.savings },
      ], '$' + state.takeHome.toLocaleString('en-US'));
    }
    const bars = document.getElementById('bars');
    if (bars) {
      drawBars(bars, HOUSEHOLD.months, [
        { values: HOUSEHOLD.spentNeeds, color: COLORS.needs },
        { values: HOUSEHOLD.spentWants, color: COLORS.wants },
        { values: HOUSEHOLD.spentSaved, color: COLORS.savings },
      ]);
    }
  }
  if (route === 'sliders') {
    const income = document.getElementById('incomeInput');
    if (income) income.addEventListener('input', () => { state.takeHome = Math.max(500, +income.value || 500); render(); });
    document.querySelectorAll('[data-slider]').forEach((el) => {
      el.addEventListener('input', () => {
        const key = el.dataset.slider;
        state.rule[key] = +el.value;
        const other = key === 'needs' ? 'wants' : 'needs';
        // Savings is always the remainder; keep it at 5% or more.
        if (state.rule.needs + state.rule.wants > 95) {
          state.rule[other] = 95 - state.rule[key];
        }
        state.rule.savings = 100 - state.rule.needs - state.rule.wants;
        render();
      });
    });
    document.querySelectorAll('[data-lines]').forEach((el) => {
      el.addEventListener('input', () => {
        state[el.dataset.lines][+el.dataset.idx].amount = Math.max(0, +el.value || 0);
        const v = document.getElementById('sliderVerdict');
        if (v) v.textContent = sliderVerdict(state);
      });
    });
  }
  if (route === 'simulator') {
    const bind = (id, key) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', () => { state.whatif[key] = +el.value || 0; render(); });
    };
    bind('wiRaise', 'raise');
    bind('wiBonus', 'bonus');
    bind('wiRent', 'rentChange');
  }
  if (route === 'paycheck') {
    const pay = document.getElementById('payInput');
    if (pay) pay.addEventListener('input', () => { state.paycheck.amount = Math.max(100, +pay.value || 100); render(); });
    document.querySelectorAll('[data-alloc]').forEach((el) => {
      el.addEventListener('input', () => {
        state.paycheck.alloc[+el.dataset.alloc].amount = Math.max(0, +el.value || 0);
        const v = document.getElementById('payVerdict');
        const total = state.paycheck.alloc.reduce((t, a) => t + a.amount, 0);
        const left = state.paycheck.amount - total;
        if (v) v.textContent = left === 0
          ? 'Coach: every dollar of this paycheck has a job. $' + (state.paycheck.alloc[2].amount * state.paycheck.perMonth).toLocaleString('en-US') + ' a month flows to savings and debt.'
          : left > 0
            ? 'Coach: $' + left + ' of this paycheck is still unassigned — put it to savings and the emergency fund finishes a month sooner.'
            : 'Coach: you assigned $' + Math.abs(left) + ' MORE than the paycheck — trim wants by that much.';
      });
    });
  }
  if (route === 'subscriptions') {
    document.querySelectorAll('[data-cancel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = state.subs[+btn.dataset.cancel];
        s.cancelled = !s.cancelled;
        render();
      });
    });
  }
  if (route === 'networth') {
    const line = document.getElementById('nwline');
    if (line) drawLine(line, state.netWorth.map((r) => r.month), state.netWorth.map((r) => r.assets - r.debts));
    const form = document.getElementById('nwForm');
    if (form) form.addEventListener('submit', (e) => {
      e.preventDefault();
      const month = document.getElementById('nwMonth').value.trim() || 'Next';
      const assets = +document.getElementById('nwAssets').value || 0;
      const debts = +document.getElementById('nwDebts').value || 0;
      state.netWorth.push({ month, assets, debts });
      render();
    });
  }
}

window.addEventListener('hashchange', render);
render();
