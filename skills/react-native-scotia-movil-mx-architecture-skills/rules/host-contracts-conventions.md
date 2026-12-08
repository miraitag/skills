---
title: Host contracts (brownfield boundary)
impact: CRITICAL
impactDescription: the feature talks to the host app only through injected contracts, each consumed by the one layer that owns its kind
tags: boundaries, contracts, brownfield, host, provider, dependency-injection
skill: host-contracts-conventions
---

## Host contracts (brownfield boundary)

**Impact: CRITICAL**

A feature library runs inside a host app (brownfield). Everything it needs from
the host arrives as a **contract** (an interface from the shared contracts
package, or one the library publishes) injected through the public props. The
library never knows the implementation. Contract names below are examples; the
rule applies to the **kind** of contract, not to a specific one.

### Entry path (only one)

```
host app ─► <Feature {...contracts}/> (public) ─► <FeatureProvider> ─► context
                                                     │
                                                     ├─ infrastructure ─► new XGatewayImpl(contract)  (data)
                                                     └─ host interaction ─► contexts/hooks/use<Contract> ─► presentation
```

### Kinds and who may consume them

| Kind                                                  | Examples                                                                          | Consumer (only)                                                         | Never                                       |
| ----------------------------------------------------- | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------- |
| Infrastructure (transport, session, device, location) | `HttpClientContract`, `SessionContract`, `DeviceInfoContract`, `LocationContract` | data gateway impl (constructor injection, built in the provider)        | domain, view-model, screen, component       |
| Host navigation / lifecycle                           | `HostActionDispatcher`, `HostNavigatorContract`                                   | **screen** (exit, back, finish, jump to a host route) via accessor hook | data, domain, view-model, components, utils |
| Host capability that returns data                     | `OtpProviderContract`, library contracts like `XContract.decrypt()`               | **view-model** via accessor hook (result goes to `UiState` as UI model) | data, domain, screen, components            |
| Telemetry / analytics                                 | `TelemetryContract`, `BehavioralInsightsContract`                                 | view-model or screen via accessor hook                                  | data, domain, components, utils             |

The examples are the built-in defaults of the scanner. A project adds its own
contracts to a kind in `.scotia-audit/profile.md` (`contracts_infra`,
`contracts_navigation`, `contracts_telemetry`); any other `*Contract` is
treated as a host capability.

1. **Public**: `<feature>-props.ts` lists every contract the feature needs,
   typed with the contract interface only (no private types, no `*Impl`).
   Props names are `camelCase` of the interface (`hostNavigatorContract:
HostNavigatorContract`).
2. **Library-published contracts** (capabilities the host must implement for
   this feature) live in `src/public/contracts/<Name>Contract.ts`, are
   exported from the public barrel and contain only types. Never declare a
   `*Contract` interface in `src/private/`.
3. **Domain** never imports the contracts package; **data** imports only
   infrastructure contracts.
4. **Nested feature** (a screen that renders another feature library, e.g. an
   orchestrator embedding an OTP feature): the screen renders
   `<OtherFeature {...props} />`; the props object (forwarded contracts +
   additional params + adapted dispatcher) is assembled in the screen's
   view-model, which may read infrastructure contracts only for that purpose.
5. **Example app** (`example/`) plays the host: one implementation per
   contract in `example/src/implementations/<contract-name>.impl.ts`
   (kebab-case), navigation-bound contracts adapted inline in
   `example/src/navigation/example.navigator.tsx`. Example code is never
   imported by `src/`.

(How the provider exposes them and the accessor hooks →
`contexts-provider-conventions`.)

**Incorrect:**

```ts
// screen asking the host for data / view-model driving host navigation
const otp = await useOtpProviderContract().getOtp();          // in *.screen.tsx
hostNavigatorContract.navigate('Login');                       // in *.view-model.ts
// data using a host interaction contract
constructor(private readonly hostActionDispatcher: HostActionDispatcher) {}
// private contract
// src/private/domain/gateway/codi.contract.ts → export interface CodiContract
```

**Correct:**

```tsx
// screen: host navigation / lifecycle
const hostActionDispatcher = useHostActionDispatcher();
const close = () => hostActionDispatcher.dispatch({ type: 'CLOSE_FEATURE', payload: { source: 'back' } });

// view-model: host capability that returns data
const otpProviderContract = useOtpProviderContract();
const otp = await otpProviderContract.getOtp();

// provider: infrastructure only into data
transfersGateway: new TransfersGatewayImpl(httpClientContract),
```

**Detection:**

```bash
grep -rn "module-contracts'" src/private/domain
grep -rnE "HostActionDispatcher|HostNavigatorContract|OtpProviderContract|TelemetryContract|BehavioralInsightsContract" src/private/data
grep -rnE "use(HostActionDispatcher|HostNavigatorContract)\(" src/private/presentation --include=*.view-model.ts
grep -rnE "use(OtpProviderContract|HttpClientContract|SessionContract)\(" src/private/presentation/screens --include=*.screen.tsx
grep -rnE "use\w*Contract\(|useHostActionDispatcher\(" src/private/presentation/screens/**/components
grep -rnE "export interface \w+Contract\b" src/private
```

**Correction:**

1. Move host navigation / lifecycle calls to the screen; move data-returning
   capabilities to the view-model and expose the result through `UiState`.
2. Wrap infrastructure usage in a gateway impl built by the provider; remove
   the contract from the context value unless a nested feature needs it.
3. Move library contracts to `src/public/contracts/` and export them.
4. `pnpm typecheck` + `pnpm lint`.
