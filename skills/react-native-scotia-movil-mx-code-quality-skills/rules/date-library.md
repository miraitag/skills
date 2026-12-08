---
title: One date library at most, and Intl before a library
impact: MEDIUM
impactDescription: smaller bundle, one way of formatting and no deprecated Moment
tags: dates, moment, dayjs, luxon, date-fns, bundle, dependencies, Intl
---

## One date library at most, and `Intl` first

**Impact: MEDIUM**

Decide per usage: `Intl` / keep library / migrate.

| Situation | Decision |
| --- | --- |
| `moment` / `moment-timezone` | no new usages; migrate formatting to `Intl`, math to native/`date-fns` |
| Two+ date libraries | choose one, migrate the rest |
| `format(date, 'dd/MM/yyyy')` for UI text | prefer `Intl.DateTimeFormat` |
| `date-fns` for calendar math | keep (tree-shakable) |
| Library pattern for an API value | keep (transport format) |

**Incorrect / Correct:**

```ts
// ❌ deprecated library + UI text via pattern
const label = moment(date).format("DD [de] MMMM");

// ✅ Intl for text, date-fns for math
const label = new Intl.DateTimeFormat(
  dates.locale,
  dates.formats.dayMonthLong,
).format(date);
const nextDate = addMonths(date, 1);
```

**Detection:** `node <skill>/scripts/scan.mjs --rule=date-library`.

**Correction:**

1. Agree the target with the team (exceptions in the baseline).
2. Migrate usage by usage; remove the unused dependency.
3. `<typecheck_cmd>`.
