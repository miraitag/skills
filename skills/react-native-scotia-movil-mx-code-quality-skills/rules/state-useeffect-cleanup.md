---
title: Effects with Dependencies and Cleanup (useEffect, useLayoutEffect, useFocusEffect)
impact: HIGH
impactDescription: prevents memory leaks, socket leaks, hanging timers, and zombie listeners
tags: state, hooks, useEffect, dependencies, cleanup, memory-leak, AbortController
---

## Effects with Dependencies and Cleanup

**Impact: HIGH**

Every effect (`useEffect`, `useLayoutEffect`, the `useFocusEffect` callback)
must return cleanup for timers, listeners, subscriptions, requests and
animations, and never omit the dependency array. Async work must be cancellable
(an `AbortController` or a `cancelled` flag flipped in the cleanup) so a
`setState` after `await` does not run on an unmounted component. (Deps →
`state-hook-dependencies`; focus APIs → `state-focus-effect`.)

**Incorrect / Correct:**

```tsx
// ❌ no deps array, no cancellation, no cleanup
useEffect(() => {
  fetch(url)
    .then((r) => r.json())
    .then((d) => setStatus(d.status));
  setInterval(() => setStatus("polling"), 5000);
});

// ✅ cancellation + cleanup, complete deps
useEffect(() => {
  const controller = new AbortController();
  fetch(url, { signal: controller.signal })
    .then((r) => r.json())
    .then((d) => setStatus(d.status))
    .catch((e) => {
      if (e.name !== "AbortError") setStatus("error");
    });
  const interval = setInterval(() => setStatus("connected"), 5000);
  const sub = AppState.addEventListener("change", onChange);
  return () => {
    controller.abort();
    clearInterval(interval);
    sub.remove();
  };
}, [url]);

// ✅ async guarded with a cancelled flag
useEffect(() => {
  let cancelled = false;
  itemsGateway.getItems().then((r) => {
    if (!cancelled && r.isSuccess) setItems(r.value);
  });
  return () => {
    cancelled = true;
  };
}, [itemsGateway]);
```

Reference: [useEffect — React Docs](https://react.dev/reference/react/useEffect)
