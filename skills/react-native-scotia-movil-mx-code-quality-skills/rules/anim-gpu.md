---
title: "GPU Animations: transform and opacity"
impact: HIGH
impactDescription: 60 fps without blocking the JS thread or forcing layout recalculation
tags: animations, GPU, transform, opacity, Animated, performance
---

## GPU Animations: transform and opacity

**Impact: HIGH**

Only `transform` (translate/scale/rotate) and `opacity` run on the GPU
compositing thread with `useNativeDriver: true`. Animating `width`, `height`,
`margin` or `top/left` forces a layout recalculation every frame and drops fps.

**Incorrect / Correct:**

```tsx
// ❌ height forces layout recalculation; useNativeDriver must be false
Animated.timing(animHeight, {
  toValue: 200,
  duration: 300,
  useNativeDriver: false,
}).start();
<Animated.View style={{ height: animHeight }}>{content}</Animated.View>;

// ✅ scaleY + opacity on the native thread
Animated.parallel([
  Animated.timing(animScale, {
    toValue: 1,
    duration: 300,
    useNativeDriver: true,
  }),
  Animated.timing(animOpacity, {
    toValue: 1,
    duration: 200,
    useNativeDriver: true,
  }),
]).start();
<Animated.View
  style={{
    transform: [{ scaleY: animScale }],
    opacity: animOpacity,
    transformOrigin: "top",
  }}
>
  {content}
</Animated.View>;
```

GPU-safe: `transform`, `opacity`. Avoid animating: `width`/`height`,
`margin`/`padding`, `top`/`left`/`right`/`bottom`, `borderWidth`.

**Detection:** `grep -rn "useNativeDriver: false" src` and `Animated.Value`
bound to layout props.

Reference: [Animations — React Native Docs](https://reactnative.dev/docs/animations)
