---
title: Yup — Validation Schemas with InferType
impact: MEDIUM
impactDescription: single source of truth for rules, error messages, and TypeScript types
tags: apis, forms, yup, InferType, abortEarly, validation
---

## Yup — Validation Schemas with InferType

**Impact: MEDIUM**

Declare the schema at module scope (not inside the component), derive the type
with `yup.InferType`, and validate with `abortEarly: false` to collect all
errors. (File name/location and the typed `createYupSchema<FormFields>` →
architecture `schemas-conventions`; runtime-built schemas →
`api-dynamic-schema-builder`.)

**Incorrect / Correct:**

```tsx
// ❌ schema recreated in render, abortEarly default (first error only)
const schema = yup.object({ email: yup.string().email().required() });
await schema.validate(values);

// ✅ module scope + InferType + abortEarly: false
const registerSchema = yup.object({
  email: yup.string().email().required(strings.registration.emailRequired),
});
type RegisterValues = yup.InferType<typeof registerSchema>;
await registerSchema.validate(values, { abortEarly: false });
```

Reference: [Yup — GitHub](https://github.com/jquense/yup)
