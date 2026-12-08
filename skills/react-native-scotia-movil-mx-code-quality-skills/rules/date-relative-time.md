---
title: Relative time ("hace 3 días") with Intl.RelativeTimeFormat when available
impact: LOW
impactDescription: correct plurals and wording without hand-written thresholds
tags: dates, Intl.RelativeTimeFormat, relative, ago, hace, ayer, polyfill, hermes
---

## Relative time

**Impact: LOW**

Prefer `Intl.RelativeTimeFormat` with `numeric: 'auto'` over hand-built
"ayer"/"hace N días". Hermes lacks it, so evaluate first:

| Project state | Decision |
| --- | --- |
| Polyfill installed or JSC engine | `Intl.RelativeTimeFormat` |
| No polyfill | one helper in a util, texts in `values/strings.ts` — never inline per screen |

Compute day differences by calendar day (`date-arithmetic-comparison`), not ms.

**Incorrect / Correct:**

```ts
// ❌ ms math + inline texts/plurals
const days = Math.floor((Date.now() - date.getTime()) / 86400000);
const label = days === 1 ? "ayer" : `hace ${days} días`;

// ✅ single helper (with polyfill)
const relativeFormatter = new Intl.RelativeTimeFormat(dates.locale, {
  numeric: "auto",
});
export const formatRelativeDays = ({ days }: Params.FormatRelativeDays) =>
  relativeFormatter.format(-days, "day");
```

**Detection:** `node <skill>/scripts/scan.mjs --rule=date-relative-time`.

**Correction:**

1. Check `package.json` for a polyfill; decide per the table.
2. Centralize in one util; texts to `values/strings.ts`; `<typecheck_cmd>`.

Reference: [MDN Intl.RelativeTimeFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/RelativeTimeFormat)
