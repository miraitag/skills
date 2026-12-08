---
title: Controlled TextInput with TypeScript
impact: HIGH
impactDescription: controlled mode mandatory for validation and programmatic clearing
tags: components, textinput, forms, keyboardType, controlled
---

## Controlled TextInput with TypeScript

**Impact: HIGH**

Always use `TextInput` controlled (`value` + `onChangeText`). Set `keyboardType`
and `secureTextEntry` where relevant; take colors from the theme, never
hardcoded.

**Incorrect / Correct:**

```tsx
// ❌ uncontrolled, no keyboardType/secureTextEntry
<TextInput placeholder="Email" />
<TextInput placeholder="Password" />

// ✅ controlled
const [email, setEmail] = useState(strings.common.empty);
<TextInput value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" returnKeyType="done" />
```

Reference: [TextInput — React Native Docs](https://reactnative.dev/docs/textinput)
