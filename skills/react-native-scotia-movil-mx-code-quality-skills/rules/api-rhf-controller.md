---
title: React Hook Form — Controller for Native TextInput
impact: HIGH
impactDescription: register() doesn't work in React Native; Controller is the correct bridge
tags: apis, forms, react-hook-form, Controller, TextInput
---

## React Hook Form — Controller for Native TextInput

**Impact: HIGH**

`register()` is DOM-only. Bind native inputs with `Controller`, wiring
`field.onChange → onChangeText`, `field.onBlur`, `field.value`. With a Yup
resolver, drop per-`Controller` `rules` (see `api-rhf-yup-resolver`).

**Incorrect / Correct:**

```tsx
// ❌ register on a TextInput
<TextInput {...register("email", { required: "Email required" })} />;

// ✅ Controller bridges RHF with the native input
<Controller
  control={control}
  name="email"
  render={({ field: { onChange, onBlur, value } }) => (
    <TextInput
      value={value}
      onChangeText={onChange}
      onBlur={onBlur}
      keyboardType="email-address"
    />
  )}
/>;
```

Reference: [useForm — React Hook Form Docs](https://react-hook-form.com/docs/useform)
