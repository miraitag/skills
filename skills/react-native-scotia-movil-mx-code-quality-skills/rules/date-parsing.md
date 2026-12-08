---
title: Parse API dates once, explicitly, at the data boundary
impact: CRITICAL
impactDescription: prevents dates shown one day early and Invalid Date on Hermes
tags: dates, parsing, new Date, Date.parse, ISO 8601, UTC, hermes, toDomainModel
---

## Parse dates once, explicitly

**Impact: CRITICAL**

`new Date(string)` is unreliable: date-only ISO (`'2026-10-04'`) parses as UTC
midnight (shows the previous day in negative offsets); non-ISO formats are
engine-dependent and `Invalid Date` on Hermes. `new Date(y, month, d)` takes a
0-based month.

1. Parse in the data layer once, inside `toDomainModel`; domain/UI receive a
   `Date`, never re-parse.
2. Date-only strings → local date from parts (`new Date(y, m - 1, d)`).
3. Date-time strings must carry `Z`/offset.
4. Guard invalid input (`Number.isNaN(date.getTime())`).

**Incorrect / Correct:**

```ts
// ❌ UTC shift / Invalid Date / 1-based month
const date = new Date(response.operation_date);
const birthday = new Date("04/10/2026");

// ✅ explicit local parse in the mapper
const toLocalDate = (value: string): Date | undefined => {
  const m = regex.isoDate.exec(value);
  if (!m) return undefined;
  const [, y, mo, d] = m.map(Number);
  return new Date(y, mo - 1, d);
};
```

**Detection:** `node <skill>/scripts/scan.mjs --rule=date-parsing`.

**Correction:**

1. Confirm the real format with the data model/API contract.
2. Move parsing into the data mapper with an explicit helper; `<typecheck_cmd>`.
