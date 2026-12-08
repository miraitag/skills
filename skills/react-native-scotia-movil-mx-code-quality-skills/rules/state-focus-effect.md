---
title: Focus effects — useFocusEffect with useCallback, useIsFocused only for rendering
impact: HIGH
impactDescription: avoids effects that re-run on every render and screens that re-render on every focus change
tags: state, hooks, navigation, useFocusEffect, useIsFocused, focus, react-navigation
---

## Focus effects — `useFocusEffect` + `useCallback`

**Impact: HIGH**

Stack screens stay mounted, so `useEffect` does not re-run on return. Use the
right focus API:

| Need | Tool |
| --- | --- |
| Run/clean up work on focus/blur | `useFocusEffect(useCallback(() => { …; return cleanup; }, [deps]))` |
| Render differently while focused | `useIsFocused()` (re-renders on focus change) |

(Cleanup → `state-useeffect-cleanup`; deps → `state-hook-dependencies`.)

**Incorrect / Correct:**

```tsx
// ❌ inline callback re-subscribes every render; useIsFocused only to fire an effect
useFocusEffect(() => {
  const s = BackHandler.addEventListener("hardwareBackPress", onBack);
  return () => s.remove();
});

// ✅ memoized callback; useIsFocused only when JSX depends on focus
useFocusEffect(
  useCallback(() => {
    const s = BackHandler.addEventListener("hardwareBackPress", onBack);
    return () => s.remove();
  }, [onBack]),
);
const isFocused = useIsFocused();
return isFocused ? <CameraPreview /> : null;
```

**Detection:** `node <skill>/scripts/scan.mjs --rule=state-focus-effect`.

Reference: [useFocusEffect — React Navigation](https://reactnavigation.org/docs/use-focus-effect)
