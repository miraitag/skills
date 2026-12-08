---
title: Read "now" outside render
impact: MEDIUM
impactDescription: stable renders, testable logic and no stale "today"
tags: dates, new Date, Date.now, render, useState, useMemo, view-model
---

## Read "now" outside render

**Impact: MEDIUM**

`new Date()` / `Date.now()` in a component body or JSX yields a new value each
render (flicker, re-renders, untestable).

| Need | Where |
| --- | --- |
| "today" for a screen | view-model once (`useState(() => new Date())`) or mapper param |
| Elapsed/countdown | interval in an effect with cleanup |
| Timestamp of an action | inside the handler, not render |
| Initial state | lazy initializer `useState(() => new Date())` |

**Incorrect / Correct:**

```tsx
// ❌ new value each render / in JSX / non-lazy
const today = new Date();
<Text>{new Date().getFullYear()}</Text>;
const [selectedDate] = useState(new Date());

// ✅ computed once, passed to the mapper
const [today] = useState(() => new Date());
const summary = useMemo(
  () => ItemSummaryMapper.toUiModel({ today, item }),
  [today, item],
);
```

**Detection:** `node <skill>/scripts/scan.mjs --rule=date-render-purity`.

**Correction:**

1. Move "now" to the view-model/handler/lazy initializer.
2. Pass it as a parameter to mappers/utils; `<typecheck_cmd>`.
