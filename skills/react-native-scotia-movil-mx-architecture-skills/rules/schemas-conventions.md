---
title: Validation schemas (Yup)
impact: MEDIUM
impactDescription: declarative and typed form validation
tags: presentation, schemas, yup, validation, forms
skill: schemas-conventions
---

## Validation schemas

**Impact: MEDIUM**

Owns the **structure** of a static schema: file name, location, and its typing
with the form's `FormFields` model. (Yup authoring mechanics → code-quality
`api-yup-schema`; runtime-built schemas → `forms-dynamic-conventions`.)

1. File `<screen>.schema.ts` next to the screen (or `*.schema.ts` under
   `presentation/schemas/` when shared).
2. Each schema typed with the form values model
   (`yup.ObjectSchema<FormFields>`), wrapped by the generic helper
   `createYupSchema<FormFields>` in `presentation/schemas/create-yup.schema.ts`.
3. `<Feature>FormFields` (camelCase, one field per control) is the source of
   truth for the generic type.
4. Messages come from `values/strings.ts` (no inline literals).
5. No UI logic or side-effects.

**Correct:**

```ts
// create-yup.schema.ts
const createYupSchema = <T extends object>(s: yup.ObjectSchema<T>) => s;

// create-new-password.schema.ts
const schema =
  createYupSchema<PasswordRequirementModel.PasswordCreationFormFields>(
    yup.object().shape({
      password: yup
        .string()
        .required(strings.createNewPassword.error)
        .min(8, strings.createNewPassword.error),
    }),
  );
```

**Detection:**

```bash
find src/private/presentation -name "*chema*.ts" | grep -vE "\.schema\.ts$"
grep -rn "yup.object" src/private/presentation | grep -v "createYupSchema"
grep -rEn "\.(required|min|max|matches|oneOf)\(\s*['\"]" src/private/presentation
grep -rn "useState\|useEffect\|navigation" src/private/presentation/schemas
```

**Correction:**

1. Rename to `<screen>.schema.ts` next to the screen (or `schemas/` if shared).
2. Wrap with `createYupSchema<FormFields>` typed by the `<Feature>FormFields` model.
3. Move validation messages to `values/strings.ts`.
4. `pnpm typecheck`.
