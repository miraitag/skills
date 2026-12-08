---
title: useCallback and useMemo
impact: HIGH
impactDescription: removes unnecessary re-renders in memoized children
tags: state, hooks, useCallback, useMemo, memo, performance
---

## useCallback and useMemo

**Impact: HIGH**

`useCallback` stabilizes a function passed to a `React.memo` child; `useMemo`
memoizes expensive computations. Without `memo` on the child, `useCallback` is
pure overhead. (Whether a child should be `memo` → `perf-react-memo`.)

**Incorrect / Correct:**

```tsx
// ❌ new function + recompute every render
const handleToggleTax = () => setTaxRate((r) => (r === 0.16 ? 0 : 0.16));
const total = items.reduce((s, i) => s + i.price * (1 + taxRate), 0);

// ✅ stable callback + memoized computation, child wrapped in memo
const TaxButton = memo(({ onToggle, rate }: Readonly<Props>) => /* ... */);
const handleToggleTax = useCallback(() => setTaxRate((r) => (r === 0.16 ? 0 : 0.16)), []);
const total = useMemo(() => items.reduce((s, i) => s + i.price * (1 + taxRate), 0), [items, taxRate]);
```

Rule: passed to a `memo` child → `useCallback`; otherwise a plain function.

Reference: [useCallback — React Docs](https://react.dev/reference/react/useCallback)
