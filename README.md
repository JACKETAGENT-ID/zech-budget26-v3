# 50/30/20 Budget Coach — The Alvarez Household

[![best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/JACKETAGENT-ID/zech-budget26-v3/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/JACKETAGENT-ID/zech-budget26-v3/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

A working household budget site for the Alvarez household (Maya + Tom, two kids) on a $5,850-a-month take-home pay. Static files only — no network requests, no framework, charts drawn with plain canvas.

## What it does

- **Coach home** — the 50/30/20 split as a donut chart, each bucket against its target with a drift verdict, six months of real spending as a stacked bar chart, savings goals with progress, and a coach verdict.
- **Rule sliders** — drag the needs/wants split (savings is always the remainder) and every figure re-computes; edit any budget line and the verdict updates.
- **What-if simulator** — a pay rise, a one-off bonus, or a rent change, with a today-vs-what-if table and the extra yearly savings.
- **Paycheck splitter** — assign each $2,925 paycheck across the three buckets; the page flags any unassigned or overspent dollar.
- **Subscription audit** — all eight subscriptions with last-use dates; the coach flags three cancel candidates worth $1,337 a year, and marking one cancelled updates the totals.
- **Net-worth tracker** — assets minus debts over six months ($26,800 → $37,150) as a line chart and table, with a form to log the next month.
- **Coach tips** — advice that reads the household's actual numbers and only fires when the numbers behind it are true.

## Run it

```sh
node --experimental-strip-types main.ts   # writes the hand-in to /output (or $MAKEFUN_OUTPUT_DIR)
```

Or serve `app/` with any static server and open `index.html` — desktop or phone.
