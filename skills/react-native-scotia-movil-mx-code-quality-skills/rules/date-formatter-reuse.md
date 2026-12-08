---
title: Create each date formatter once
impact: MEDIUM
impactDescription: avoids building an Intl formatter per render, per list item or per call
tags: dates, Intl.DateTimeFormat, toLocaleDateString, performance, FlatList, renderItem, useMemo
---

## Create each date formatter once

**Impact: MEDIUM**

Building an `Intl.DateTimeFormat` is expensive; `format()` is cheap.
`toLocaleDateString(locale, options)` rebuilds a formatter every call.

| Situation | Where the formatter lives |
| --- | --- |
| Fixed locale + options | module scope (`const xFormatter = new Intl.DateTimeFormat(…)`) |
| Options depend on props/state | `useMemo(() => new Intl.DateTimeFormat(…), [deps])` |
| One label, outside lists | `toLocaleDateString(...)` acceptable |

For lists, format in the mapper (`toUiModel`) so the UI model carries the text.

**Incorrect / Correct:**

```tsx
// ❌ one formatter per item / per call
<Text>
  {new Intl.DateTimeFormat(dates.locale, dates.formats.shortDate).format(
    item.date,
  )}
</Text>;

// ✅ once per module, formatted in the mapper
const shortDateFormatter = new Intl.DateTimeFormat(dates.locale, {
  ...dates.formats.shortDate,
  timeZone: dates.timeZone,
});
export const MovementMapper = {
  toUiModel({ amount, date, id }: MovementDomainModel): MovementUiModel {
    return { amount, dateText: shortDateFormatter.format(date), id };
  },
};
```

**Detection:** `node <skill>/scripts/scan.mjs --rule=date-formatter-reuse`.

**Correction:**

1. Move the formatter to module scope (or `useMemo` when options change).
2. Prefer formatting in the mapper; `<typecheck_cmd>`.
