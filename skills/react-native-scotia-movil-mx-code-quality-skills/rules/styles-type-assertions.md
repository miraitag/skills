---
title: Type StyleSheet Entries with satisfies ViewStyle / TextStyle / ImageStyle
impact: MEDIUM
impactDescription: safe type validation without unsafe 'as' assertions
tags: styles, typescript, satisfies, ViewStyle, TextStyle, ImageStyle, StyleSheet
---

## Type StyleSheet Entries with `satisfies`

**Impact: MEDIUM**

Validate style entries with `satisfies ViewStyle | TextStyle | ImageStyle`
(TS 4.9+) instead of `as`, which bypasses checking and can mask misplaced
properties.

**Incorrect / Correct:**

```tsx
// ❌ `as` hides that fontWeight belongs to TextStyle, not ViewStyle
container: { flex: 1, fontWeight: '700' } as ViewStyle,

// ✅ satisfies validates without widening
container: { flex: 1, padding: 16 } satisfies ViewStyle,
title: { fontSize: 24, fontWeight: '700' } satisfies TextStyle,
avatar: { width: 48, height: 48, resizeMode: 'cover' } satisfies ImageStyle,
```

Reference: [satisfies Operator — TypeScript](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html#the-satisfies-operator)
