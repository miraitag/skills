---
title: Named handlers passed by reference (no inline arrows in JSX)
impact: HIGH
impactDescription: stable callbacks, readable JSX and fewer child re-renders
tags: components, handlers, callback, reference, inline-arrow, onPress
---

## Named handlers passed by reference

**Impact: HIGH**

Callback props (`onPress`, `onChange`, `onSubmit`, …) take a **named handler by
reference**, not an inline arrow declared in JSX (which creates a new identity
each render and defeats `memo`/`useCallback`). Name handlers by intent
(`handleSubmit`, `handleNavigateToDetail`). A thin arrow only to bind an
argument (`() => handleSelect(id)`) is acceptable when no cleaner API exists.

**Incorrect / Correct:**

```tsx
// ❌ inline arrows in JSX
<Pressable onPress={() => console.log('pressed', amount)} />
<Button onPress={() => navigation.navigate('Detail', { amount })} />

// ✅ named handlers by reference
const handleLogAmount = () => console.log('pressed', amount);
const handleNavigateToDetail = () => navigation.navigate('Detail', { amount });
<Pressable onPress={handleLogAmount} />
<Button onPress={handleNavigateToDetail} />
```

Reference: [Responding to Events — React Docs](https://react.dev/learn/responding-to-events)
