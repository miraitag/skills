---
title: Reactive Context state in the Provider
impact: HIGH
impactDescription: prevents mutable stores inside context that never trigger React re-renders
tags: state, hooks, context, provider, useState, useReducer, reactivity
---

## Reactive Context state in the Provider

**Impact: HIGH**

The value crossing a context boundary must be React state (`useState` /
`useReducer`). A mutable class/object instance stored in the context value never
triggers re-renders. (State ownership → architecture `contexts-state-conventions`.)

**Incorrect / Correct:**

```tsx
// ❌ mutable store: setState mutates a field, React never re-renders
class FeatureStoreImpl {
  private state = INITIAL;
  setState = (p) => {
    this.state = { ...this.state, ...p };
  };
  getState = () => this.state;
}
const value = useMemo(() => ({ featureStore: new FeatureStoreImpl() }), []);

// ✅ reactive snapshot + actions
const [featureState, setValue] = useState(INITIAL);
const setFeatureState = useCallback(
  (p) => setValue((c) => ({ ...c, ...p })),
  [],
);
const value = useMemo(
  () => ({ featureState, setFeatureState }),
  [featureState, setFeatureState],
);
```

Expose the current snapshot + actions, not imperative `getX()` accessors;
`useMemo` stabilizes the value but does not replace React state.

Reference: [State as a Snapshot — React Docs](https://react.dev/learn/state-as-a-snapshot)
