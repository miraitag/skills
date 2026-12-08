---
title: Navigation structure
impact: MEDIUM
impactDescription: keeps route configuration isolated from screens and view logic
tags: presentation, navigation, structure, screens, router
skill: navigation-structure-conventions
---

## Navigation structure

**Impact: MEDIUM**

The feature navigation stack should live in `src/private/presentation/navigation/` and stay separate from screen components. Route configuration belongs to a dedicated navigation boundary, not to screen folders or general presentation files.

**Incorrect:**

```tsx
// ❌ navigation code mixed with a screen
export const ItemsScreen = () => {
  const Stack = createNativeStackNavigator();
  return <Stack.Navigator />;
};
```

**Correct:**

```tsx
// ✅ navigation config stays in presentation/navigation
// src/private/presentation/navigation/items.navigator.tsx
const Stack = createNativeStackNavigator<ItemsParamList>();
```

**Detection:**

```bash
find src/private/presentation -type f | grep -E "(navigator|stack|routes)"
# and
grep -rn "createStackNavigator\|createNativeStackNavigator" src/private/presentation
```

**Correction:**

1. Keep route composition in `src/private/presentation/navigation/`.
2. Move navigator setup out of screens and out of root presentation folders.
3. Keep the screen layer focused on rendering, while navigation owns routes and params.
