---
title: Typed API Consumption with States
impact: HIGH
impactDescription: eliminates crashes from null access and blank screen states
tags: apis, fetch, typed, discriminated-union, loading, error, cancellation
---

## Typed API Consumption with States

**Impact: HIGH**

Model loading / error / success with a discriminated union so TypeScript
guarantees safe access, and render a UI for each state. (Where the request lives
→ architecture `data-gateway-impl-conventions`; cancellation →
`state-useeffect-cleanup`.)

**Incorrect / Correct:**

```tsx
// ❌ untyped null, no states → user.name crashes
const [user, setUser] = useState(null);

// ✅ discriminated union + three UIs
type FetchState<T> =
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; message: string };
const [state, setState] = useState<FetchState<User>>({ status: "loading" });
if (state.status === "loading") return <ActivityIndicator />;
if (state.status === "error") return <Text>{state.message}</Text>;
return <Text>{state.data.name}</Text>;
```

Reference: [Network — React Native Docs](https://reactnative.dev/docs/network)
