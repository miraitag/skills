---
title: React.memo to Prevent Re-renders
impact: HIGH
impactDescription: avoids re-running expensive logic when props do not change
tags: performance, memo, re-render, memoization, React.memo
---

## React.memo to Prevent Re-renders

**Impact: HIGH**

Wrap a child that re-renders often (or inside a list) in `memo` so it is skipped
when props are shallow-equal. Most effective with stabilized function/object
props. (Stabilizing those props → `state-usecallback-usememo`.)

**Incorrect / Correct:**

```tsx
// ❌ re-renders on every parent change though title never changes
const PageHeader = ({ title }: { title: string }) => <Text>{title}</Text>;

// ✅ memo skips re-render when title is unchanged
const PageHeader = memo(({ title }: { title: string }) => <Text>{title}</Text>);
// custom comparison: memo(Component, (prev, next) => prev.title === next.title)
```

Reference: [memo — React Docs](https://react.dev/reference/react/memo)
