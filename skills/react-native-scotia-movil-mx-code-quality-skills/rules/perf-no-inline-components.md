---
title: Do Not Define Components inside Components
impact: CRITICAL
impactDescription: prevents unmounts and remounts on every render of the parent
tags: performance, components, scope, remount, unmount
---

## Do Not Define Components inside Components

**Impact: CRITICAL — causes flickering and state loss**

A component defined inside another is a new type every parent render, so React
unmounts/remounts it (lost state, re-run effects). Extract subcomponents to
module level (or their own file) and pass explicit props.

**Incorrect / Correct:**

```tsx
// ❌ Avatar is a new type each render → remount
const UserProfile = ({ userId }: Props) => {
  const Avatar = ({ size }: { size: number }) => (
    <View style={{ width: size }} />
  );
  return <Avatar size={72} />;
};

// ✅ extracted, memoized, explicit props
const Avatar = memo(({ initial, size }: Readonly<AvatarProps>) => (
  <View style={styles.avatar} />
));
const UserProfile = ({ userId }: Props) => (
  <Avatar initial={userId[0]} size={72} />
);
```

Reference: [Components — React Docs](https://react.dev/learn/your-first-component#nesting-and-organizing-components)
