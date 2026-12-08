---
title: pnpm as the package manager with quarantine and exotic dep blocking
impact: HIGH
impactDescription: prevents supply chain attacks and newly published packages with malicious code
tags: conventions, pnpm, security, supply chain, dependencies, minimumReleaseAge
---

## pnpm as the package manager

**Impact: HIGH**

Use pnpm with a security-focused `.npmrc`: a release-age quarantine for new
packages and blocking exotic sub-dependency formats used in supply-chain
attacks. Declare the required `engines`/`packageManager`.

**Incorrect / Correct:**

```ini
# ❌ npm/yarn without quarantine installs freshly published versions immediately

# ✅ .npmrc
minimumReleaseAge=1440        # 24h quarantine for new versions
blockExoticSubdeps=true       # block IPFS/git-hosted sub-deps
node-linker=isolated
```

```jsonc
// package.json
{ "engines": { "node": ">=18", "pnpm": ">=9" }, "packageManager": "pnpm@9.0.0" }
```

Audit with `pnpm audit --audit-level=high`.

Reference: [pnpm .npmrc — minimumReleaseAge](https://pnpm.io/npmrc#minimumreleaseage)
