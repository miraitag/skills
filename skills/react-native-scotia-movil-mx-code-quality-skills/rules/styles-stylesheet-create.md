---
title: StyleSheet.create vs Inline Styles
impact: HIGH
impactDescription: eliminates GC allocation churn in Hermes and validates styles statically
tags: styles, StyleSheet, inline, performance, Hermes, GC
---

## StyleSheet.create vs Inline Styles

**Impact: HIGH**

Define static styles with `StyleSheet.create` (allocated once, statically
validated); compute prop/state-dependent styles with `useMemo` or a theme hook.
Never pass raw inline object literals in JSX. (Collocating styles → architecture
`screen-components-conventions`; hardcoded colors → `conv-design-tokens`.)

**Incorrect / Correct:**

```tsx
// ❌ new objects every render
<Pressable
  style={{ flex: 1, backgroundColor: isActive ? "#1e40af" : "#1e293b" }}
/>;

// ✅ static in StyleSheet + dynamic memoized
const dynamicStyles = useMemo(
  () => ({ tab: { backgroundColor: isActive ? a : b } }),
  [isActive],
);
<Pressable style={[styles.tab, dynamicStyles.tab]} />;
const styles = StyleSheet.create({
  tab: { flex: 1, alignItems: "center", paddingVertical: 12 },
});
```

Reference: [StyleSheet — React Native Docs](https://reactnative.dev/docs/stylesheet)
