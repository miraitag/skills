---
title: Explicit locale and time zone; never toISOString() as a calendar date
impact: HIGH
impactDescription: same text on every device and no day shift across time zones
tags: dates, locale, timeZone, toISOString, getTimezoneOffset, Intl
---

## Explicit locale and time zone

**Impact: HIGH**

1. Every formatter passes `dates.locale` (no device-default, no scattered
   literals).
2. Time zone is a decision (`date_time_zone`): `device` or an IANA zone passed
   as `timeZone: dates.timeZone` for business times.
3. `toISOString()` is UTC — `.slice(0,10)` as "today" returns the next day in
   negative offsets. Build a local API date from local parts in one data-layer
   helper (`toApiDate`).
4. No manual `getTimezoneOffset()` arithmetic (breaks with DST) — use `timeZone`.

**Incorrect / Correct:**

```ts
// ❌ device locale / UTC slice / manual offset
date.toLocaleDateString();
const today = new Date().toISOString().split("T")[0];

// ✅ explicit locale + timeZone; transport date from local parts
new Intl.DateTimeFormat(dates.locale, {
  ...dates.formats.shortDate,
  timeZone: dates.timeZone,
});
const toApiDate = (d: Date) =>
  [d.getFullYear(), d.getMonth() + 1, d.getDate()]
    .map((p) => String(p).padStart(2, "0"))
    .join("-");
```

**Detection:** `node <skill>/scripts/scan.mjs --rule=date-locale-timezone`.

**Correction:**

1. Add `locale`/`timeZone` to `values/dates.ts`; pass them to every formatter.
2. Replace UTC slicing with a local formatter/helper; `<typecheck_cmd>`.
