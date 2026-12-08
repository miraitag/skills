---
title: Design Tokens (no hardcoded colors)
impact: HIGH
impactDescription: theme changes without touching components; consistent palette
tags: conventions, design tokens, theme, colors, typography
---

## Design Tokens (no hardcoded colors)

**Impact: HIGH**

Single owner of hardcoded colors / magic style values. (The `values/` folder and
texts → architecture `values-conventions`.)

Fix order for a literal color (`'#EC111A'`, `rgb(…)`, `'red'`):

1. Read it from the design-system theme hook mapped to the semantic role by
   meaning (`theme.colorSemantic.<role>`).
2. If the theme has no equivalent, declare it once in `values/colors.ts`
   (`colors.<feature>.<name>`) and consume it from there.
3. If the design-system package is missing, report it first.

Exception: `fill` / `stroke` / `stopColor` on `react-native-svg` shapes of a
multicolor illustration are artwork, not theme. Styles in the same file are not
exempt.

Prefer a layered token architecture (base palette → semantic roles → component)
so a rebrand touches only the base layer.

**Incorrect / Correct:**

```tsx
// ❌ hardcoded hex + magic value
const styles = StyleSheet.create({ button: { backgroundColor: "#EC111A" } });

// ✅ semantic token from the theme
const { theme } = useTheme();
<Pressable
  style={{ backgroundColor: theme.colorSemantic.backgroundPrimary }}
/>;
```

Reference: [Material Design 3 — Color System](https://m3.material.io/styles/color/system/overview)
