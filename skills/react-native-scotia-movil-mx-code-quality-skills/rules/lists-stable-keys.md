---
title: Stable keys in lists and map
impact: HIGH
impactDescription: prevents remounts, loss of local state, and inefficient reconciliation
tags: lists, keys, map, reconciliation, keyExtractor, performance
---

## Stable keys in lists and map

**Impact: HIGH**

Keys must identify an element stably across renders. Index-based keys break
reconciliation when order, insertion or filtering changes: React remounts cells
and loses local state.

**Incorrect / Correct:**

```tsx
// ❌ index as key
items.map((item, index) => <View key={index}>{/* … */}</View>);
<FlatList keyExtractor={(_, index) => index.toString()} /* … */ />;

// ✅ stable business key
items.map((item) => <View key={item.id}>{/* … */}</View>);
<FlatList keyExtractor={(item) => item.id} /* … */ />;
```

Use `id` or an immutable business key; if none exists, derive one from the
domain — never `index`.

**Detection:** `grep -rn "key={index}\|key={i}\|(_, index) => index" src`

Reference: [React Docs — Rendering Lists](https://react.dev/learn/rendering-lists)
