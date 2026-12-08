---
title: Functional Component and Pressable
impact: CRITICAL
impactDescription: mandatory modern pattern — TouchableOpacity is deprecated
tags: components, pressable, functional, class
---

## Functional Component and Pressable

**Impact: CRITICAL**

Use functional components and `Pressable` (not class components or
`TouchableOpacity`). `Pressable` exposes the `pressed` state via a style
function for feedback; add `accessibilityRole`, `accessibilityState` and
`hitSlop`.

**Incorrect / Correct:**

```tsx
// ❌ class + TouchableOpacity + hardcoded colors
class ActionButton extends Component<Props> { render() { return <TouchableOpacity .../>; } }

// ✅ functional + Pressable + theme tokens
export const ActionButton = ({ disabled, label, onPress }: Readonly<Props>) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    accessibilityRole="button"
    accessibilityState={{ disabled }}
    hitSlop={8}
    style={({ pressed }) => [styles.button, { opacity: pressed && !disabled ? 0.8 : 1 }]}
  >
    <CanvasText>{label}</CanvasText>
  </Pressable>
);
```

Reference: [Pressable — React Native Docs](https://reactnative.dev/docs/pressable)
