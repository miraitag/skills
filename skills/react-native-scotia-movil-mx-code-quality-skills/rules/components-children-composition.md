---
title: Composition with children
impact: HIGH
impactDescription: reduces coupling and increases reuse of container components
tags: components, children, composition, ReactNode
---

## Composition with children

**Impact: HIGH**

A container component should accept `children: ReactNode` and wrap them with
shared styles/behavior, instead of hardcoding its content through specific props.

**Incorrect / Correct:**

```tsx
// ❌ component knows its content → not reusable
const Card = ({ body, footer, title }: Readonly<CardProps>) => (/* fixed layout */);

// ✅ content-agnostic container
interface CardProps { children: ReactNode; style?: StyleProp<ViewStyle> }
const Card = ({ children, style }: Readonly<CardProps>) => (
  <View style={[styles.card, style]}>{children}</View>
);
```

Reference: [Passing JSX as children — React](https://react.dev/learn/passing-props-to-a-component#passing-jsx-as-children)
