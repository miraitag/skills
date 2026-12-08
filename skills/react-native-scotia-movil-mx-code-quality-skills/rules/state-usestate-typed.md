---
title: Typed useState and Functional Setter
impact: HIGH
impactDescription: prevents stale state and guarantees type safety in future assignments
tags: state, hooks, useState, functional-setter, stale-state
---

## Typed useState and Functional Setter

**Impact: HIGH**

Give `useState<T>` an explicit generic when the type is not inferable (or broader
than the initial value), and use the functional setter when the next value
depends on the previous one.

**Incorrect / Correct:**

```tsx
// ❌ no generic (inferred null), direct setter reads stale value
const [settings, setSettings] = useState(null);
setCount(count + 1);
setCount(count + 1); // both read 0 → 1

// ✅ explicit generic + functional setter
const [settings, setSettings] = useState<Settings | null>(null);
setCount((prev) => prev + 1);
setCount((prev) => prev + 1); // → 2
```

Reference: [useState — React Docs](https://react.dev/reference/react/useState)
