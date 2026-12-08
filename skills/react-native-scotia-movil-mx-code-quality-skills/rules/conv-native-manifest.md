---
title: Permissions in native manifests (iOS plist + Android manifest)
impact: HIGH
impactDescription: stores reject apps with generic or incorrect permissions for the target API version
tags: conventions, permissions, iOS, Android, Info.plist, AndroidManifest, security
---

## Permissions in native manifests

**Impact: HIGH**

iOS usage descriptions must be specific and contextual; Android permissions must
match the target API (e.g. `READ_MEDIA_IMAGES` on API 33+ instead of
`READ_EXTERNAL_STORAGE`, kept only with `maxSdkVersion="32"`).

**Incorrect / Correct:**

```xml
<!-- ❌ generic description / deprecated permission on API 33+ -->
<key>NSCameraUsageDescription</key><string>This app needs access.</string>
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />

<!-- ✅ specific description / versioned permissions -->
<key>NSCameraUsageDescription</key><string>Scan your QR code with the camera.</string>
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />
<uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />
```

| Feature | iOS | Android ≤32 | Android ≥33 |
| --- | --- | --- | --- |
| Camera | `NSCameraUsageDescription` | `CAMERA` | `CAMERA` |
| Gallery | `NSPhotoLibraryUsageDescription` | `READ_EXTERNAL_STORAGE` | `READ_MEDIA_IMAGES` |
| Location | `NSLocationWhenInUseUsageDescription` | `ACCESS_FINE_LOCATION` | `ACCESS_FINE_LOCATION` |
| Biometrics | `NSFaceIDUsageDescription` | `USE_BIOMETRIC` | `USE_BIOMETRIC` |

Reference: [Apple — Protected resources](https://developer.apple.com/documentation/uikit/protecting_the_user_s_privacy/requesting_access_to_protected_resources)
