---
title: Complete dependencies in hooks
impact: HIGH
impactDescription: prevents stale closures, duplicated effects, and intermittent bugs
tags: state, hooks, dependencies, useEffect, useFocusEffect, useCallback, stale-closure
---

## Complete dependencies in hooks

**Impact: HIGH**

`useEffect`, `useFocusEffect` and `useCallback` must declare every external
variable they use. Keep `react-hooks/exhaustive-deps` enabled; stabilize
functions with `useCallback` instead of omitting them.

**Incorrect / Correct:**

```tsx
useEffect(() => {
  getItems();
}, []); // ❌ getItems missing
useEffect(() => {
  getItems();
}, [getItems]); // ✅

useFocusEffect(
  useCallback(() => {
    analyticsContract.changeContext(selection.type);
  }, [analyticsContract, selection.type]),
); // ✅ all deps listed
```

Reference: [Synchronizing with Effects — React Docs](https://react.dev/learn/synchronizing-with-effects)
