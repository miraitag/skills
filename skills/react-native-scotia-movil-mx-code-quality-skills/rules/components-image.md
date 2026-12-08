---
title: Image — Dimensions, resizeMode and Accessibility
impact: HIGH
impactDescription: image invisible without explicit dimensions; accessibility mandatory
tags: components, image, accessibility, resizeMode, dimensions
---

## Image — Dimensions, resizeMode and Accessibility

**Impact: HIGH**

Remote images need explicit `width`/`height`, `resizeMode="cover"` to keep the
aspect ratio, and an `accessibilityLabel`. Prop-dependent styles use `useMemo`,
not `StyleSheet.create` (static only). Prefer `ImageSourcePropType` over
`uri: string`.

**Incorrect / Correct:**

```tsx
// ❌ no dimensions / no label / stretch distorts
<Image source={source} />
<Image source={source} style={{ width: 200, height: 150 }} />

// ✅ dimensions + cover + label, dynamic size via useMemo
const dynamic = useMemo(() => ({ width: size, height: size, borderRadius: size / 2 } as const), [size]);
<Image source={avatarSource} style={[styles.image, dynamic]} resizeMode="cover" accessible accessibilityLabel={`Photo of ${name}`} />
```

Reference: [Image — React Native Docs](https://reactnative.dev/docs/image)
