---
title: gap instead of margin for Spacing
impact: MEDIUM
impactDescription: eliminates the "last element with extra margin" problem
tags: styles, gap, spacing, flexbox, margin
---

## gap instead of margin for Spacing

**Impact: MEDIUM**

Use `gap` on the container for uniform spacing between children instead of
per-child margins (avoids the last-element margin problem).

**Incorrect / Correct:**

```tsx
// ❌ ad-hoc margins per child
<Pressable style={[styles.btn, { marginTop: 24 }]} />;
// styles: inputSpacing: { marginTop: 6 }

// ✅ gap on the container
const styles = StyleSheet.create({
  form: { padding: 24, gap: 16 },
  field: { gap: 6 },
});
```

Reference: [Layout Props — React Native Docs](https://reactnative.dev/docs/layout-props#gap)
