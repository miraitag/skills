---
title: Responsive Flexbox with useWindowDimensions
impact: MEDIUM
impactDescription: layouts that adapt to orientation and screen density
tags: styles, flexbox, responsive, useWindowDimensions, dimensions
---

## Responsive Flexbox with useWindowDimensions

**Impact: MEDIUM**

Prefer `flex: 1` and percentages over fixed pixel widths; use
`useWindowDimensions` (updates on rotation) for breakpoints.

**Incorrect / Correct:**

```tsx
// ❌ fixed width breaks across devices
<View style={{ width: 360, flexDirection: "row" }} />;

// ✅ responsive
const { width } = useWindowDimensions();
const isTablet = width >= 768;
const styles = StyleSheet.create({
  card: { width: "100%", flexDirection: "row" },
  info: { flex: 1 },
});
```

Reference: [Flexbox — React Native Docs](https://reactnative.dev/docs/flexbox)
