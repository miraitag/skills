---
title: Modal — Visibility, onRequestClose and SafeArea
impact: HIGH
impactDescription: without onRequestClose Android Back has no effect; SafeAreaContext required for Edge-to-Edge
tags: components, modal, android, safearea, onRequestClose, safe-area-context
---

## Modal — Visibility, onRequestClose and SafeArea

**Impact: HIGH**

`onRequestClose` is mandatory (Android Back). Use `react-native-safe-area-context`
(`useSafeAreaInsets`), not the deprecated `SafeAreaView` from `react-native`.
Control visibility with `visible={isOpen}` rather than conditionally unmounting,
so the native exit animation plays.

**Incorrect / Correct:**

```tsx
// ❌ no onRequestClose, conditional unmount skips exit animation
{
  visible && (
    <Modal visible>
      <View style={{ flex: 1 }} />
    </Modal>
  );
}

// ✅ controlled visibility + onRequestClose + insets
const insets = useSafeAreaInsets();
<Modal
  visible={visible}
  transparent
  animationType="fade"
  onRequestClose={onDismiss}
>
  <Pressable style={styles.backdrop} onPress={onDismiss} />
  <View
    style={[
      styles.container,
      { paddingTop: insets.top, paddingBottom: insets.bottom },
    ]}
  >
    {children}
  </View>
</Modal>;
```

Reference: [Modal — React Native Docs](https://reactnative.dev/docs/modal)
