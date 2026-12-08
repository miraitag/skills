---
title: Platform.OS and Platform.select
impact: MEDIUM
impactDescription: clean per-platform style separation inside StyleSheet
tags: styles, platform, Platform.select, ios, android
---

## Platform.OS and Platform.select

**Impact: MEDIUM**

Centralize per-platform style variations with `Platform.select` inside
`StyleSheet.create` instead of building style objects with platform logic in the
component body.

**Incorrect / Correct:**

```tsx
// ❌ platform logic in the component, objects rebuilt each render
const shadowStyle =
  Platform.OS === "ios"
    ? { shadowColor, shadowOpacity: 0.15 }
    : { elevation: 4 };

// ✅ Platform.select inside StyleSheet (registered once)
const styles = StyleSheet.create({
  header: {
    padding: 16,
    ...Platform.select({
      ios: { shadowOpacity: 0.2, shadowRadius: 4 },
      android: { elevation: 6 },
    }),
  },
  title: {
    fontSize: Platform.select<number>({ ios: 17, android: 18, default: 17 }),
  },
});
```

Reference: [Platform — React Native Docs](https://reactnative.dev/docs/platform)
