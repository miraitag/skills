---
title: React Hook Form + Yup — yupResolver and Single Source of Truth
impact: HIGH
impactDescription: a single source of truth for rules, types, and error messages
tags: apis, forms, react-hook-form, yup, yupResolver, resolver
---

## React Hook Form + Yup — yupResolver

**Impact: HIGH**

`yupResolver(schema)` delegates all validation to Yup; with it active, per-field
`Controller` `rules` are ignored — don't mix them. `isValid` drives the submit
button.

**Incorrect / Correct:**

```tsx
// ❌ rules mixed with the resolver (silently ignored)
useForm({ resolver: yupResolver(schema) });
<Controller name="email" rules={{ required: '...' }} render={...} />

// ✅ schema is the only validation source, no Controller rules
const { control, handleSubmit, formState: { isValid } } = useForm<RegistrationValues>({
  resolver: yupResolver(registrationSchema), mode: 'onBlur',
});
<Controller control={control} name="name" render={({ field }) => <TextInput {...field} />} />
<Pressable disabled={!isValid} onPress={handleSubmit(onSubmit)} />;
```

Reference: [resolver — React Hook Form](https://react-hook-form.com/docs/useform#resolver)
