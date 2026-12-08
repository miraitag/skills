---
title: Rules of Hooks — no conditional or looped hook calls
impact: HIGH
impactDescription: a conditional hook call corrupts React's hook order
tags: state, hooks, rules-of-hooks, eslint, conditional
---

## Rules of Hooks — no conditional or looped hook calls

**Impact: HIGH**

React identifies hooks by call order. Call hooks only at the top level — never in
conditions, loops, nested functions or after an early `return`. Move the
condition into the hook (argument / `enabled` flag). Keep
`react-hooks/rules-of-hooks` as `error`. (Hook naming → architecture
`hooks-conventions`.)

**Incorrect / Correct:**

```tsx
// ❌ early return before hooks + conditional/looped hook calls
if (!userId) return null;
if (tab === "posts") {
  const posts = usePosts(userId);
}
items.forEach((item) => useTrack(item.id));

// ✅ hooks at top level, condition passed as argument
const [tab, setTab] = useState<"info" | "posts">("info");
const posts = usePosts(userId, { enabled: tab === "posts" });
useTrackMany(items.map((item) => item.id));
if (!userId) return null;
```

Reference: [Rules of Hooks — React Docs](https://react.dev/reference/rules/rules-of-hooks)
