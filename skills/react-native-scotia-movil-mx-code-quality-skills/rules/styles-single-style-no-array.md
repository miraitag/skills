---
title: A single style is passed directly, not inside an array
impact: LOW
impactDescription: avoids allocating a new array on every render and keeps style props readable
tags: styles, style, array, StyleSheet, composition
---

## A single style is passed directly, not inside an array

**Impact: LOW**

The array form of a style prop is for **composing** several styles. Wrapping one
style in an array allocates a new array each render. Applies to every style prop
(`style`, `contentContainerStyle`, `textStyle`, …).

**Incorrect / Correct:**

```tsx
<View style={[styles.container]} />                           // ❌
<View style={styles.container} />                             // ✅
<View style={[styles.row, isSelected && styles.selected]} />  // ✅ real composition
```

**Detection:** `node <skill>/scripts/scan.mjs --rule=styles-single-style-no-array`.

**Correction:**

1. `style={[x]}` → `style={x}`.
2. `pnpm lint --fix`.
