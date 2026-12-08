---
title: Dynamic Forms (runtime-built React Hook Form + Yup)
impact: HIGH
impactDescription: typed, layer-respecting forms whose fields are only known at runtime
tags: presentation, forms, dynamic, react-hook-form, yup, resolver, controller
skill: forms-dynamic-conventions
---

## Dynamic Forms (runtime-built React Hook Form + Yup)

**Impact: HIGH**

The dynamic counterpart of `forms-conventions`: the fields come from gateway
data, so the schema, value shape and default values are built at runtime. The
four artifacts and layer split still apply (API mechanics →
`api-dynamic-schema-builder`).

### Artifacts

| Artifact | File / symbol | Owns |
| --- | --- | --- |
| Field descriptor UI | `<Feature>FieldUiModel` in `model/<feature>-field.ui-model.ts` | view shape of one field |
| UI mapper | `<Feature>FieldMapper.toUiModel` | domain descriptor → UI |
| Form fields model | `<Feature>FormFields` = `Record<string, string \| undefined>` | open value map |
| Schema factory | `<screen>.schema.ts`: `(fields) => createYupSchema<FormFields>(…)` | validation |
| Screen | `<screen>.screen.tsx` | derives schema + defaultValues |
| View-model | `<screen>.view-model.ts` | fetches + maps descriptors, submit |

Rules:

1. The view-model fetches the descriptors, maps them with `toUiModel`, and
   stores only `<Feature>FieldUiModel[]` in `uiState`. The screen reads them.
2. `FormFields` is an open map (`Record<string, string | undefined>`), never
   `any`, shared by the schema factory and `useForm`.
3. `<Feature>FieldUiModel` is the single source of a field's metadata.
4. The schema is a factory in `<screen>.schema.ts`; messages from `strings`.
5. The screen only derives `schema`/`defaultValues` and resets on change — no
   fetch, no field `useState`.

**Incorrect / Correct:**

```tsx
// ❌ gateway + field state in the screen, FormFields as any
const fields = await gateway.getDynamicFields(code, type);
const [values, setValues] = useState<Record<string, string>>({});
const { control } = useForm<any>();

// ✅ view-model maps to UI models; screen derives from uiState
setUiState((p) => ({
  ...p,
  itemFields: result.value.map(ItemFieldMapper.toUiModel),
}));
const schema = useMemo(() => createItemSchema(formFields), [formFields]);
const { control, handleSubmit, reset } =
  useForm<ItemCreationModel.ItemCreationFormFields>({
    resolver: yupResolver(schema),
    defaultValues,
  });
```

**Detection:**

```bash
grep -rln "createYupSchema\|yupResolver" src/private/presentation/screens | xargs -l grep -l "\.map(" 2>/dev/null
grep -rn "useState<Record" src/private/presentation/screens
grep -rln "createYupSchema" src/private/presentation/screens/*/* | grep -vE "\.schema\.ts$"
```

**Correction:**

1. Make the schema a factory in `<screen>.schema.ts`; put the descriptor in
   `model/<feature>-field.ui-model.ts` and the open `FormFields` map in
   `model/<feature>.model.ts`.
2. Move the descriptor gateway call to the view-model; map with `toUiModel`.
3. Keep derivation of `schema`/`defaultValues` in the screen; no field `useState`.
4. Apply `api-dynamic-schema-builder` for the mechanics.
5. `pnpm typecheck` + `pnpm lint --fix`.
