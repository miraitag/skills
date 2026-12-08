---
title: Native Stack Navigator with TypeScript
impact: HIGH
impactDescription: native OS transitions without jank; compile-time route typing
tags: navigation, native-stack, TypeScript, RootStackParamList, transitions
---

## Native Stack Navigator with TypeScript

**Impact: HIGH**

Use `@react-navigation/native-stack` (native-thread transitions) with the feature
`ParamList` as the navigator generic. Screens read navigation and params through
**typed hooks**, never through `route`/`navigation` screen props and never as
individual component props. Wrap every `navigate()` in a named `handleNavigateTo*`
handler passed by reference.

> Navigator/param _files_ and "no logic in the navigator" → `navigation-conventions`.

**Incorrect / Correct:**

```tsx
// ❌ JS stack, untyped hook, params as props, inline navigate
const Stack = createStackNavigator();
const ItemsScreen = ({ itemId }: { itemId: string }) => {
  const navigation = useNavigation();
  return (
    <Pressable onPress={() => navigation.navigate("Error", { frontCode })} />
  );
};

// ✅ native-stack + typed hooks + handler by reference
const Stack = createNativeStackNavigator<FeatureParams>();
const ItemsScreen = () => {
  const navigation = useNavigation<NavigationProp<FeatureParams>>();
  const route = useRoute<RouteProp<FeatureParams, "Items">>();
  const { itemId } = route.params;

  const handleNavigateToError = () =>
    navigation.navigate("Error", { frontCode });

  return <Pressable onPress={handleNavigateToError} />;
};
```

**Detection:** `grep -rn "createStackNavigator\|useNavigation()\|useRoute()\|NativeStackScreenProps" src`
and inline `onPress={() => navigation.navigate`.

Reference: [Native Stack Navigator — React Navigation](https://reactnavigation.org/docs/native-stack-navigator)
