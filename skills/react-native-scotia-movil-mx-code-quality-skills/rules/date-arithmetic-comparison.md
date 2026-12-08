---
title: Calendar math and comparisons without milliseconds tricks
impact: HIGH
impactDescription: correct day differences, month additions and equality checks
tags: dates, arithmetic, 86400000, getTime, setMonth, differenceInCalendarDays, date-fns, comparison
---

## Calendar math and comparisons

**Impact: HIGH**

A day is not always 86 400 000 ms (DST), so millisecond tricks are wrong.

| Need | Do | Not |
| --- | --- | --- |
| Same instant | `a.getTime() === b.getTime()` | `a === b` (references) |
| Same calendar day | `isSameDay(a, b)` or compare y/m/d | `Math.floor(ms / 86400000)` |
| Add N days | `addDays(date, n)` or `new Date(y, m, d + n)` | `getTime() + n * 86400000` |
| Add months | `addMonths(date, n)` (clamps) | `setMonth(getMonth() + n)` (overflow) |
| Days between | `differenceInCalendarDays(a, b)` | `(a - b) / 86400000` |
| Year | `getFullYear()` | `getYear()` (deprecated) |

Use `date-fns` only if accepted (`date-library`); otherwise the native
constructor with parts normalizes overflow.

**Incorrect / Correct:**

```ts
if (startDate === endDate) {
} // ❌ reference comparison
const tomorrow = new Date(today.getTime() + 86400000); // ❌
// ✅
if (startDate.getTime() === endDate.getTime()) {
}
const tomorrow = new Date(
  today.getFullYear(),
  today.getMonth(),
  today.getDate() + 1,
);
const nextDueDate = addMonths(nextDue, 1);
```

**Detection:** `node <skill>/scripts/scan.mjs --rule=date-arithmetic-comparison`.

**Correction:**

1. Decide instant vs calendar day per finding.
2. Replace with `getTime()` comparisons or calendar functions.
3. `<typecheck_cmd>`.
