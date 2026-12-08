---
title: Async flows in the view-model — branch on Result, no try/catch
impact: MEDIUM
impactDescription: keeps error handling in the network layer and every gateway outcome handled
tags: api, async, error-handling, result, view-model, navigation
---

## Async flows in the view-model — branch on Result, no try/catch

**Impact: MEDIUM**

Errors of any kind (network, HTTP, parsing, timeouts) are already handled by
the network layer library, and the gateway always resolves to
`Result<T, ServiceError>`. View-models must **not** use `try/catch` nor
`.catch()`: they only branch on the result — success and failure — and both
branches must be handled (loading off, fallback UI / navigation on failure).

**Incorrect / Correct:**

```ts
// ❌ try/catch in the view-model (duplicates the network layer)
try {
  const result = await itemGateway.createItem(item);
  navigation.navigate(Routes.Ticket, { data: result.value });
} catch (error) {
  navigation.navigate(Routes.Error, { error: normalizeError(error) });
}

// ❌ failure branch ignored
const result = await itemGateway.createItem(item);
navigation.navigate(Routes.Ticket, { data: result.value });

// ✅ branch on success / failure, no try/catch
const result = await itemGateway.createItem(item);
setUiState((s) => ({ ...s, isLoading: false }));
if (!result.isSuccess) {
  navigation.navigate(Routes.Error, { error: result.error });
  return;
}
navigation.navigate(Routes.Ticket, {
  data: TicketMapper.toUiModel(result.value),
});
```

**Detection:**

```bash
grep -rnE "\btry\s*\{|\bcatch\s*\(|\.catch\(" src --include="*.view-model.ts"
```

**Correction:**

1. Remove the `try/catch` / `.catch()` and keep the awaited gateway call.
2. Branch on the `Result`: failure → loading off + fallback (error
   screen/modal or error in `UiState`); success → `toUiModel` + continue.
