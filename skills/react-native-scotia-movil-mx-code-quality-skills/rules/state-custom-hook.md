---
title: Custom Hook — useApi<T>
impact: MEDIUM
impactDescription: removes duplicated fetch logic across multiple components
tags: state, hooks, custom-hook, fetch, generic, reusable
---

## Custom Hook — useApi<T>

**Impact: MEDIUM**

Extract stateful logic duplicated across components into one typed, reusable
hook. (Decomposing a single large screen → architecture
`screen-decomposition-conventions`; hook name/folder → `hooks-conventions`.)

**Incorrect / Correct:**

```tsx
// ❌ fetch + loading + error copy-pasted into every component
const [user, setUser] = useState<any>(null);
const [loading, setLoading] = useState(true);
useEffect(() => {
  fetch(url).then(/* ... */);
}, [url]);

// ✅ reusable generic hook with a discriminated state
type ApiState<T> =
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; message: string };

function useApi<T>(url: string) {
  const [state, setState] = useState<ApiState<T>>({ status: "loading" });
  const refetch = useCallback(() => {
    let cancelled = false;
    setState({ status: "loading" });
    fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<T>;
      })
      .then((data) => {
        if (!cancelled) setState({ status: "success", data });
      })
      .catch((e) => {
        if (!cancelled) setState({ status: "error", message: e.message });
      });
    return () => {
      cancelled = true;
    };
  }, [url]);
  useEffect(() => refetch(), [refetch]);
  return { state, refetch };
}
```

Reference: [Custom Hooks — React Docs](https://react.dev/learn/reusing-logic-with-custom-hooks)
