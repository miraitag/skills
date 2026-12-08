---
title: Date for instants and math, Intl.DateTimeFormat for text the user reads
impact: HIGH
impactDescription: localized, time-zone aware dates without hand-built strings
tags: dates, Date, Intl.DateTimeFormat, toLocaleDateString, formatting, getMonth, padStart
---

## Date for instants and math, `Intl.DateTimeFormat` for text

**Impact: HIGH**

Evaluate each finding; not a blind rewrite.

| Need | Use | Not |
| --- | --- | --- |
| Store/compare/add/send an instant | `Date` (`getTime()`, ISO) | formatted strings |
| Show a date/time to the user | `Intl.DateTimeFormat(locale, options).format(date)` | `getDate()+'/'+(getMonth()+1)…`, `padStart`, month arrays |
| Pieces separated (day big, month small) | `formatter.formatToParts(date)` | month-name arrays |
| Relative ("hace 3 días") | `date-relative-time` | — |

Keep `Date`/manual formatting for transport values (API `YYYY-MM-DD`, file
names, cache keys) — that is not user text. `toDateString()`/`toUTCString()` are
debug formats.

**Incorrect / Correct:**

```ts
// ❌ month names + manual layout + debug format
const label = `${date.getDate()} ${MONTHS[date.getMonth()]}`;
<Text>{date.toDateString()}</Text>

// ✅ one formatter, options from values/dates.ts
const shortDateFormatter = new Intl.DateTimeFormat(dates.locale, { ...dates.formats.shortDate, timeZone: dates.timeZone });
export const formatShortDate = ({ date }: Params.FormatShortDate) => shortDateFormatter.format(date);
```

**Detection:** `node <skill>/scripts/scan.mjs --rule=date-api-choice`.

**Correction:**

1. Classify each value: user text → formatter; transport → keep `Date`/ISO.
2. Add options to `values/dates.ts`; build the formatter once (`date-formatter-reuse`).
3. Remove unused month/weekday arrays; `<typecheck_cmd>`.

Reference: [MDN Intl.DateTimeFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat)
