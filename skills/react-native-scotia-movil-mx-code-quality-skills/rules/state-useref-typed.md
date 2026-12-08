---
title: Typed useRef — Components and Persistent Values
impact: MEDIUM
impactDescription: avoids unnecessary re-renders for values that don't need to update the UI
tags: state, hooks, useRef, focus, timer, imperative
---

## Typed useRef — Components and Persistent Values

**Impact: MEDIUM**

Use typed `useRef` for native component refs (`.focus()`) and for mutable values
that must persist without re-rendering (timers, ids). Does the change need to
update the UI? → `useState`; otherwise → `useRef`. Also flags `useState` values
never read in JSX/deps (move to a ref or remove).

**Incorrect / Correct:**

```tsx
// ❌ useState for a timer → extra render + stale closure
const [timerId, setTimerId] = useState(null);

// ✅ typed refs for the input and the timer
const inputRef = useRef<TextInput>(null);
const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
const handleChange = (text: string) => {
  if (timerRef.current) clearTimeout(timerRef.current);
  timerRef.current = setTimeout(() => onSearch(text), 400);
};
inputRef.current?.focus();
```

Reference: [useRef — React Docs](https://react.dev/reference/react/useRef)
