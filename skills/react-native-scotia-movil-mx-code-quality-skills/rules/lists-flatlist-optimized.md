---
title: Optimized FlatList and Virtualized Lists
impact: CRITICAL
impactDescription: virtualization with getItemLayout and windowSize tuning prevents memory bloat and scroll drops
tags: lists, FlatList, virtualization, memo, keyExtractor, getItemLayout, windowSize, performance
---

## Optimized FlatList and Virtualized Lists

**Impact: CRITICAL**

`ScrollView` mounts every child at once; `FlatList` virtualizes and mounts only
the render window. For smooth scroll: memoize the item, provide `getItemLayout`
when height is fixed, tune `windowSize` (default 21 is excessive on mobile) and
`initialNumToRender`.

**Incorrect / Correct:**

```tsx
// ❌ ScrollView + map: all items in RAM
<ScrollView>
  {products.map((p) => <View key={p.id}>{/* … */}</View>)}
</ScrollView>

// ✅ FlatList virtualized
const ITEM_HEIGHT = 72;
const ProductItem = memo(({ name, price }: ItemProps) => (/* … */));

const ProductList = ({ products }: Props) => {
  const keyExtractor = useCallback((item: Product) => item.id, []);
  const renderItem: ListRenderItem<Product> = useCallback(
    ({ item }) => <ProductItem name={item.name} price={item.price} />, []);
  const getItemLayout = useCallback(
    (_: unknown, index: number) => ({ length: ITEM_HEIGHT, offset: ITEM_HEIGHT * index, index }), []);

  return (
    <FlatList
      data={products}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      getItemLayout={getItemLayout}
      initialNumToRender={10}
      maxToRenderPerBatch={10}
      windowSize={7}
    />
  );
};
```

For thousands of rows consider `@shopify/flash-list` (recycles native views).

**Detection:** `grep -rn "ScrollView" src` wrapping a `.map()`; `FlatList`
without `getItemLayout`/`windowSize` on fixed-height lists.

Reference: [FlatList — React Native Docs](https://reactnative.dev/docs/flatlist)
