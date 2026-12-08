---
title: Runtime Permissions — check → request → BLOCKED
impact: HIGH
impactDescription: correct flow that distinguishes DENIED (dialog) from BLOCKED (Settings)
tags: apis, permissions, react-native-permissions, runtime, iOS, android
---

## Runtime Permissions — check → request → BLOCKED

**Impact: HIGH**

Permissions have four states: `GRANTED`, `DENIED` (dialog possible), `BLOCKED`
(Settings only), `UNAVAILABLE`. `check()` queries without a dialog; call
`request()` only on `DENIED`; on `BLOCKED` route the user to `openSettings()`.
Select the platform constant with `Platform.OS`.

**Incorrect / Correct:**

```tsx
// ❌ hardcoded iOS, no check, no BLOCKED handling
await request(PERMISSIONS.IOS.CAMERA);

// ✅ check → request → BLOCKED
const permission =
  Platform.OS === "ios" ? PERMISSIONS.IOS.CAMERA : PERMISSIONS.ANDROID.CAMERA;
const status = await check(permission);
if (status === RESULTS.GRANTED) return true;
if (status === RESULTS.DENIED)
  return (await request(permission)) === RESULTS.GRANTED;
if (status === RESULTS.BLOCKED) {
  Alert.alert(title, blocked, [{ onPress: openSettings, text }]);
}
return false;
```

Reference: [react-native-permissions](https://github.com/zoontek/react-native-permissions)
