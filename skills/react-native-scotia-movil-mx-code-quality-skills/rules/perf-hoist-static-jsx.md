---
title: Hoist Static JSX out of the Component
impact: HIGH
impactDescription: avoids recreating FlatList references on every render
tags: performance, jsx, static, module, FlatList, hoist
---

## Hoist Static JSX out of the Component

**Impact: HIGH**

JSX that depends on neither props nor state should be a module-level constant so
its reference is stable. Critical for `ItemSeparatorComponent` /
`ListEmptyComponent`, which re-process `FlatList` on new references.

**Incorrect / Correct:**

```tsx
// ❌ new references each render
const ItemList = ({ items }: Props) => {
  const Separator = () => <View style={styles.separator} />;
  return <FlatList data={items} ItemSeparatorComponent={Separator} />;
};

// ✅ hoisted to module scope
const Separator = () => <View style={styles.separator} />;
const EmptyState = () => (
  <View style={styles.empty}>
    <Text>{strings.search.noResults}</Text>
  </View>
);
const ItemList = ({ items }: Props) => (
  <FlatList
    data={items}
    ItemSeparatorComponent={Separator}
    ListEmptyComponent={EmptyState}
  />
);
```

Reference: [Optimizing FlatList — React Native Docs](https://reactnative.dev/docs/optimizing-flatlist-configuration)
