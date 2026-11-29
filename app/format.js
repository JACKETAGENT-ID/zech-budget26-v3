/* Money and percent formatting, plus the 50/30/20 split math.
   Every figure on the site flows through these helpers so a number
   can never be shown in two different shapes. */

export function money(n) {
  const v = Math.round(n * 100) / 100;
  return '$' + v.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

export function moneyCents(n) {
  return '$' + (Math.round(n * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function pct(n) {
  return (Math.round(n * 10) / 10) + '%';
}

/* Split a monthly take-home into the three buckets for a given rule. */
export function splitBudget(takeHome, rule) {
  return {
    needs: (takeHome * rule.needs) / 100,
    wants: (takeHome * rule.wants) / 100,
    savings: (takeHome * rule.savings) / 100,
  };
}

/* How far a bucket's actual share sits from its target, in points. */
export function drift(actualPct, targetPct) {
  return Math.round((actualPct - targetPct) * 10) / 10;
}

export function driftLabel(d) {
  if (d > 5) return 'over target by ' + d + ' pts — trim it';
  if (d < -5) return 'under target by ' + Math.abs(d) + ' pts — room to move';
  return 'on target';
}

export function sum(lines) {
  return lines.reduce((t, l) => t + l.amount, 0);
}
