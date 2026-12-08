---
title: Derived State — Compute During Render
impact: HIGH
impactDescription: removes extra renders caused by a synchronization useEffect
tags: state, hooks, derived-state, useMemo, antipattern, useEffect
---

## Derived State — Compute During Render

**Impact: HIGH**

If a value can be computed from existing props/state, compute it during render
(use `useMemo` only for expensive work) instead of storing it in state and
syncing it with `useEffect`.

**Incorrect / Correct:**

```tsx
// ❌ redundant state + sync effect → extra renders, risk of drift
const [total, setTotal] = useState(0);
useEffect(() => {
  setTotal(items.reduce((s, i) => s + i.price * i.qty, 0));
}, [items]);

// ✅ derived during render
const itemCount = items.reduce((s, i) => s + i.qty, 0);
const total = useMemo(
  () => items.reduce((s, i) => s + i.price * i.qty, 0),
  [items],
);
```

Reference: [You Might Not Need an Effect — React Docs](https://react.dev/learn/you-might-not-need-an-effect)
