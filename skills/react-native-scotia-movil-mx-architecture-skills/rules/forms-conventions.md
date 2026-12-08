---
title: Forms (React Hook Form + Yup)
impact: HIGH
impactDescription: consistent, typed, and layer-respecting form implementation
tags: presentation, forms, react-hook-form, yup, resolver, controller
skill: forms-conventions
---

## Forms (React Hook Form + Yup)

**Impact: HIGH**

Owns the **structure and layer boundaries** of a static form (RHF/Yup API
mechanics → code-quality `api-yup-schema`, `api-rhf-controller`,
`api-rhf-yup-resolver`, `api-form-submit-viewmodel`, `state-form-touched`).
Runtime-built forms → `forms-dynamic-conventions`.

Required runtime deps: `react-hook-form`, `yup`, `@hookform/resolvers`.

### The four artifacts

| Artifact | File / symbol | Owns |
| --- | --- | --- |
| Form fields model | `<Feature>FormFields` in `model/<name>.model.ts` | the value shape |
| Schema | `<screen>.schema.ts` | validation rules |
| Screen | `<screen>.screen.tsx` | renders + wires inputs |
| View-model | `<screen>.view-model.ts` | gateway, loading, error, submit |

Rules:

1. All four artifacts exist, correctly named/located.
2. One shared type: `<Feature>FormFields` types both the schema and
   `useForm<FormFields>()` (never `any`).
3. Layer split: schema = rules only; screen = render + wire (no field `useState`,
   no gateway); view-model = side-effects + submit handler.
4. Deps present as runtime `dependencies`.

**Incorrect / Correct:**

```tsx
// ❌ field state + validation + gateway in the screen
const [password, setPassword] = useState('');
await gateway.resetPassword({ newPassword: password });

// ✅ RHF + schema + view-model
const { createNewPassword } = useCreateNewPasswordScreenViewModel();
const { control, handleSubmit } = useForm<...FormFields>({ resolver: yupResolver(schema) });
onPress={handleSubmit(createNewPassword)};
```

**Detection:**

```bash
for dir in $(grep -rln "useForm" src/private/presentation/screens | xargs -n1 dirname | sort -u); do
  ls "$dir"/*.schema.ts "$dir"/*.view-model.ts "$dir"/model/*.model.ts 2>/dev/null || echo "Missing artifact in: $dir"
done
grep -rn "useForm<any>\|useForm(" src/private/presentation
grep -rn "useState" src/private/presentation/screens/*/*.screen.tsx
grep -E "\"(react-hook-form|yup|@hookform/resolvers)\"" package.json
```

**Correction:**

1. Ensure the four artifacts exist with correct names.
2. Type the schema and `useForm<FormFields>()` with the same model.
3. Move field `useState`/validation out of the screen (rules→schema,
   side-effects→view-model).
4. Add missing deps; apply the code-quality RHF/Yup rules.
5. `pnpm typecheck` + `pnpm lint --fix`.
