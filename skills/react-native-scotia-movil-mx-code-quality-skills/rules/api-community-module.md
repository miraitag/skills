---
title: Community Modules — Check Hardware Availability
impact: HIGH
impactDescription: prevents an unhandled exception on devices without the sensor
tags: apis, community-modules, hardware, biometrics, isSensorAvailable
---

## Community Modules — Check Hardware Availability

**Impact: HIGH**

For hardware modules (biometrics, camera, GPS) verify availability before
invoking the main API, and create the module instance once at module level.

**Incorrect / Correct:**

```tsx
// ❌ instance per call, no availability check → crash on devices without the sensor
async function authenticate() {
  const rnBiometrics = new ReactNativeBiometrics();
  const { success } = await rnBiometrics.simplePrompt({
    promptMessage: "Confirm",
  });
  return success;
}

// ✅ singleton + early guard
const rnBiometrics = new ReactNativeBiometrics();
async function authenticate() {
  const { available, biometryType } = await rnBiometrics.isSensorAvailable();
  if (!available) return false;
  const { success } = await rnBiometrics.simplePrompt({
    promptMessage: `Confirm with ${biometryType}`,
  });
  return success;
}
```

Reference: [React Native Directory](https://reactnative.directory/)
