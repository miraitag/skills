#!/usr/bin/env node
// Architecture scanner — deterministic detection for the rules in rules/.
// Usage (from the audited project root):
//   node <skill>/scripts/scan.mjs                      summary (scope auto: diff if a baseline exists, else full)
//   node <skill>/scripts/scan.mjs --scope=full|diff|<path> [--base=<ref>] [--only=<rule|category,...>]
//   node <skill>/scripts/scan.mjs --rule=<id> [--limit=25 --offset=0]   candidate hits for one rule (file:line + text)
//   node <skill>/scripts/scan.mjs --skip=<id>:<file>:<line>[,...]   add skipped findings to the baseline
//   node <skill>/scripts/scan.mjs --init-profile       create/print .scotia-audit/profile.md
// Hits are candidates: the agent confirms each one by reading only that range.
// Topics owned by the code-quality skill are deliberately NOT detected here.

import {
  basename,
  cmp,
  esc,
  fileHit,
  list,
  matchClose,
  run,
} from "./lib/core.mjs";

const under = (ctx, sub) => new RegExp(`^${esc(ctx.P)}/${sub}`);
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*(\.[a-z0-9]+(-[a-z0-9]+)*)*$/;
const VERBS =
  "get|post|put|patch|fetch|create|delete|remove|update|edit|select|calculate|search|validate|send|save|set|add|load|submit|register|verify|check|confirm|cancel|generate|retrieve|process|find|make|do";
const VERB_MODEL =
  /^export (interface|namespace|type) (Get|Create|Delete|Edit|Select|Calculate|Search|Validate)\w*(Ui|Data|Domain)?Model\b/;
const VERB_DECL = new RegExp(
  `\\b(interface|namespace|type)\\s+((?:${VERBS.split("|")
    .map((v) => v[0].toUpperCase() + v.slice(1))
    .join("|")})[A-Z]\\w*)`,
);
const VERB_FILE = new RegExp(`^(?:${VERBS})-`);
// `<screen>.view-model.ts` es el hook de la pantalla (lleva su nombre), no un modelo.
const MODEL_FILE = /(?<!\.view)(\.|-)model\.ts$/;
const TRANSPORT = "Request|Response|Payload|DTO|Dto|Req|Resp|Res|Body|Json|Raw";
// top-level declarations of a model file (column 0)
const topLevel = (src) =>
  [
    ...src.matchAll(
      /^(export\s+)?(interface|type|enum|class|namespace)\s+(\w+)/gm,
    ),
  ].map((m) => ({
    kind: m[2],
    name: m[3],
    exported: Boolean(m[1]),
    index: m.index,
  }));
const hasLayers = (ctx) =>
  ctx.exists(ctx.P) || `no ${ctx.P}/ (layers_root in profile)`;
// shared file roles and import matcher (one definition for every rule)
const IS_VIEW_MODEL = /view[-._]?model\.tsx?$/i;
const IS_SCREEN = /screen\.tsx$/;
const IS_PROVIDER = /\/contexts\/provider\/[^/]+\.provider\.tsx$/;
const fromDirs = (dirs) => new RegExp(`from '[^']*/(${dirs})/`);
const REACT_IMPORT = /from '(react|react-native)'/;
// host contract kinds (brownfield); defaults are overridable per project in the profile
const CONTRACT_KINDS = {
  infra:
    "HttpClientContract|SessionContract|DeviceInfoContract|LocationContract",
  navigation: "HostActionDispatcher|HostNavigatorContract",
  telemetry: "TelemetryContract|BehavioralInsightsContract",
};
const contractKinds = (ctx) =>
  Object.fromEntries(
    Object.entries(CONTRACT_KINDS).map(([k, def]) => {
      const extra = list(ctx.profile[`contracts_${k}`]);
      return [k, [def, ...extra].join("|")];
    }),
  );

const rules = [
  // ── Names (cross-cutting) ──
  {
    id: "naming-conventions",
    cat: "Names",
    impact: "HIGH",
    applies: hasLayers,
    check: (ctx) => [
      // naming-conventions owns ALL model-file suffix checks (layer rules only check content)
      ...ctx.fileHits(
        (f) =>
          f.startsWith(`${ctx.P}/`) &&
          /(-ui\.model\.ts|\.response\.ts|\.request\.model\.ts)$/.test(f),
        "legacy model suffix",
      ),
      ...ctx.fileHits(
        (f) =>
          f.startsWith(`${ctx.P}/`) &&
          /\/model\/[^/]*-model\.ts$/.test(f) &&
          !/\.(ui|data|domain)-model\.ts$/.test(f),
        "legacy -model suffix",
      ),
      ...ctx.fileHits(
        (f) =>
          under(ctx, "domain/model/").test(f) &&
          /\.model\.ts$/.test(f) &&
          !/\.domain-model\.ts$/.test(f),
        "domain model file must be *.domain-model.ts",
      ),
      // every .ts in data/api/model/ IS a data model by location → must be *.data-model.ts (catches .response.ts, .reponse.ts, .dto.ts, … and typos)
      ...ctx.fileHits(
        (f) =>
          under(ctx, "data/api/model/").test(f) &&
          /\.tsx?$/.test(f) &&
          !/\.data-model\.ts$/.test(f) &&
          !/\/index\.tsx?$/.test(f),
        "data model file must be *.data-model.ts",
      ),
      // models are nouns: file names and every declaration inside model files (data, domain, ui by default)
      ...(() => {
        const allowed = new Set(list(ctx.profile.model_verb_exceptions));
        // a file is a model by suffix (*.model.ts) OR by location (domain/model, data/api/model) so odd suffixes are still checked
        const modelDir = new RegExp(
          `^${esc(ctx.P)}/(domain/model|data/api/model)/`,
        );
        const isModel = (f) =>
          f.startsWith(`${ctx.P}/`) &&
          /\.tsx?$/.test(f) &&
          !/\/index\.tsx?$/.test(f) &&
          (MODEL_FILE.test(f) || modelDir.test(f));
        return [
          ...ctx.fileHits(
            (f) =>
              isModel(f) &&
              VERB_FILE.test(basename(f)) &&
              !allowed.has(basename(f)),
            "verb in model file name (models are nouns)",
          ),
          ...ctx
            .grep({ test: isModel }, VERB_DECL, {
              note: "verb in model name (models are nouns)",
            })
            .filter((h) => !allowed.has((h.text.match(VERB_DECL) || [])[2])),
          ...ctx
            .grep(under(ctx, ""), VERB_MODEL, {
              note: "verb in model name (models are nouns)",
            })
            .filter((h) => !isModel(h.file)),
        ];
      })(),
      // transport terms: forbidden in the domain (file names, declarations, properties) and in UI names
      ...(() => {
        const terms = [
          ...TRANSPORT.split("|"),
          ...list(ctx.profile.domain_forbidden_terms),
        ].join("|");
        const dom = new RegExp(`^${esc(ctx.P)}/domain/`);
        return [
          ...ctx.fileHits(
            (f) =>
              dom.test(f) &&
              /(request|response|payload|dto)/i.test(basename(f)),
            "transport term in domain file name",
          ),
          ...ctx.grep(
            dom,
            new RegExp(
              `\\b(interface|type|namespace|enum|class)\\s+\\w*(${terms})\\b`,
            ),
            { note: "transport term in domain declaration" },
          ),
          ...ctx.grep(
            dom,
            /^\s+(readonly\s+)?\w*(request|response|payload|dto|Request|Response|Payload|Dto|DTO)\w*\??\s*:/,
            { note: "transport term in domain property" },
          ),
          ...ctx.grep(
            new RegExp(`^${esc(ctx.P)}/presentation/`),
            /\b(interface|type|namespace|class)\s+\w*(Request|Response|Payload|DTO|Dto)\b/,
            { note: "transport term in UI name" },
          ),
        ];
      })(),
      // symbol suffix must match the layer that declares it
      ...ctx.grep(
        new RegExp(`^${esc(ctx.P)}/(data|presentation)/`),
        /^\s*export (interface|type|namespace|class) \w+DomainModel\b/,
        { note: "DomainModel declared outside domain/" },
      ),
      ...ctx.grep(
        new RegExp(`^${esc(ctx.P)}/(domain|presentation)/`),
        /^\s*export (interface|type|namespace|class) \w+DataModel\b/,
        { note: "DataModel declared outside data/" },
      ),
      ...ctx.grep(
        new RegExp(`^${esc(ctx.P)}/(domain|data)/`),
        /^\s*export (interface|type|namespace|class) \w+UiModel\b/,
        { note: "UiModel declared outside presentation/" },
      ),
    ],
  },
  {
    id: "conv-kebab-case-files",
    cat: "Names",
    impact: "MEDIUM",
    check: (ctx) =>
      ctx.fileHits((f) => {
        const name = basename(f).replace(/\.(ts|tsx)$/, "");
        if (name === "index" || /^use[A-Z][A-Za-z0-9]*$/.test(name))
          return false;
        if (
          f.startsWith(`${ctx.S}/public/`) &&
          /^[A-Z][A-Za-z0-9]*$/.test(name)
        )
          return false; // main embeddable component
        if (
          /\.tsx$/.test(f) &&
          /^[A-Z][A-Za-z0-9]*$/.test(name) &&
          (ctx.variant === "design-system" || f.includes("/components/"))
        )
          return false; // PascalCase component: design system or subcomponent
        return !KEBAB.test(name);
      }, "file name not kebab-case"),
  },
  {
    id: "conv-ts-file-suffixes",
    cat: "Names",
    impact: "MEDIUM",
    check: (ctx) => [
      ...ctx.fileHits(
        (f) => /^(models?|types?|interfaces?|enums?)\.ts$/.test(basename(f)),
        "generic file name without suffix",
      ),
      ...ctx.fileCheck(
        /\.ts$/,
        (src, f) =>
          !/\.enum\.ts$/.test(f) &&
          /^export (const )?enum /m.test(src) &&
          /^export (interface|type) /m.test(src) &&
          "mixes runtime enum with types",
      ),
    ],
  },

  // ── Boundaries (dependency rule: imports point inward only) ──
  {
    id: "layer-boundaries-conventions",
    cat: "Boundaries",
    impact: "CRITICAL",
    applies: hasLayers,
    check: (ctx) => {
      const layer = (sub) => under(ctx, `${sub}/`);
      return [
        ...ctx.grep(
          layer("domain"),
          fromDirs("data|presentation|values|utils|schemas"),
          {
            note: "domain imports an outer layer",
          },
        ),
        ...ctx.grep(layer("(domain|data)"), REACT_IMPORT, {
          note: "domain/data depends on React / RN",
        }),
        ...ctx.grep(
          layer("data"),
          fromDirs("presentation|values|utils|schemas"),
          {
            note: "data imports presentation-side code",
          },
        ),
        ...ctx
          .grep(layer("presentation"), fromDirs("data"), {
            note: "presentation imports data/ (only the provider may import *.gateway.impl)",
          })
          .filter(
            (h) =>
              !(IS_PROVIDER.test(h.file) && /\.gateway\.impl'/.test(h.text)),
          ),
        ...ctx.grep(layer("(presentation|domain)"), /\b[A-Z]\w*DataModel\b/, {
          note: "data model crosses the data boundary",
        }),
        ...ctx.grep(layer("domain"), /\b[A-Z]\w*UiModel\b/, {
          note: "UI model in domain",
        }),
        ...ctx.grep(/\.ui-model\.ts$/, fromDirs("domain|data"), {
          note: "UI model imports domain/data (convert in the UI mapper)",
        }),
        ...ctx.grep(
          layer("(values|utils)"),
          fromDirs("domain|data|presentation|schemas"),
          {
            note: "values/utils depend on a layer",
          },
        ),
        ...ctx.grep(layer("values"), fromDirs("utils"), {
          note: "values depend on utils",
        }),
        ...ctx.grep(layer("schemas"), fromDirs("domain|data"), {
          note: "schema depends on domain/data",
        }),
        ...ctx.grep(
          new RegExp(`^${esc(ctx.S)}/public/`),
          fromDirs("domain|data|screens"),
          {
            note: "public imports internals (only provider + navigator)",
          },
        ),
        ...ctx
          .grep(
            layer("presentation/screens"),
            /\b\w+DomainModel\b|[gG]ateway\b|ProviderState\b/,
            {
              note: "screen/component reaches beyond UI models (move to the view-model)",
            },
          )
          .filter(
            (h) => !IS_VIEW_MODEL.test(h.file) && !/\/mapper\//.test(h.file),
          ),
      ];
    },
  },
  {
    id: "host-contracts-conventions",
    cat: "Boundaries",
    impact: "CRITICAL",
    applies: hasLayers,
    heuristic: true,
    check: (ctx) => {
      const { infra, navigation, telemetry } = contractKinds(ctx);
      const ANY_CONTRACT = `[A-Z]\\w*Contract|${navigation}`;
      const use = (names) => new RegExp(`\\buse(${names})\\(`);
      const screens = under(ctx, "presentation/screens/");
      // a file that renders another feature library forwards contracts on purpose
      const nested = (f) =>
        /<[A-Z]\w*\s+\{\.\.\.\w*[pP]rops\}/.test(ctx.read(f) || "");
      const role = (f) =>
        IS_SCREEN.test(f) ? "screen" : IS_VIEW_MODEL.test(f) ? "vm" : "other";
      return [
        ...ctx.grep(
          under(ctx, "domain/"),
          /\b[A-Z]\w*Contract\b|module-contracts'/,
          {
            note: "domain knows a host contract",
          },
        ),
        ...ctx.grep(
          under(ctx, "data/"),
          new RegExp(`\\b(?!(?:${infra})\\b)(${ANY_CONTRACT})\\b`),
          {
            note: "data uses a non-infrastructure contract",
          },
        ),
        ...ctx
          .grep(under(ctx, "presentation/"), use(navigation), {
            note: "host navigation/lifecycle contract outside a screen",
          })
          .filter(
            (h) => !/\/contexts\//.test(h.file) && role(h.file) !== "screen",
          ),
        ...ctx
          .grep(screens, use(ANY_CONTRACT), {
            note: "contract used in a component (only screens / view-models)",
          })
          .filter((h) => role(h.file) === "other"),
        ...ctx
          .grep(screens, use("\\w*Contract"), {
            not: use(`${navigation}|${telemetry}|${infra}`),
            note: "data-returning contract in a screen (move to the view-model)",
          })
          .filter((h) => role(h.file) === "screen" && !nested(h.file)),
        ...ctx
          .grep(screens, use(infra), {
            note: "infrastructure contract in presentation (gateway only; nested feature props in the view-model)",
          })
          .filter((h) => !(role(h.file) === "vm" && nested(h.file))),
        ...ctx.grep(under(ctx, ""), /^export (interface|type) \w+Contract\b/, {
          note: "contract declared in private (move to src/public/contracts/)",
        }),
      ];
    },
  },

  // ── Models (cross-cutting) ──
  {
    id: "model-independence-conventions",
    cat: "Models",
    impact: "HIGH",
    applies: hasLayers,
    check: (ctx) => {
      // a file is a model by suffix (*.model.ts / *-model.ts) OR by location
      // (domain/model, data/api/model, any screen model/ folder)
      const modelDir = new RegExp(
        `^${esc(ctx.P)}/(domain/model|data/api/model)/`,
      );
      const screenModelDir = new RegExp(
        `^${esc(ctx.P)}/presentation/screens/.*/model/`,
      );
      const isModel = (f) =>
        f.startsWith(`${ctx.S}/`) &&
        /\.tsx?$/.test(f) &&
        !/\/index\.tsx?$/.test(f) &&
        (MODEL_FILE.test(f) || modelDir.test(f) || screenModelDir.test(f));
      // only another *project model* couples the model: a `*Model` type or a
      // type imported from a relative path. External library types
      // (`SvgProps` from 'react-native-svg', …) are not models → not flagged.
      const bare = (t) => t.replace(/<.*$/, "").replace(/\[\]$/, "").trim();
      return ctx.fileCheckAll({ test: isModel }, (src, _f, push) => {
        // names imported from a relative module (another local model/type)
        const relative = new Set();
        for (const m of src.matchAll(
          /^import\s+(?:type\s+)?\{([^}]*)\}\s+from\s+'(\.[^']*)'/gm,
        ))
          for (const n of m[1].split(","))
            relative.add(n.replace(/\s+as\s+\w+/, "").trim());
        const isModelType = (t) =>
          /Model$/.test(bare(t)) || relative.has(bare(t));
        // interface/class extending another project model
        for (const m of src.matchAll(
          /\b(interface|class)\s+\w+\s*(?:<[^>]*>)?\s+extends\s+([^{]+)\{/g,
        )) {
          const bases = m[2].split(",").map(bare).filter(Boolean);
          if (bases.some(isModelType))
            push(
              ctx.lineOf(src, m.index),
              ctx.lineAt(src, m.index).trim(),
              "model extends another model (inline the fields into a standalone, independent model)",
            );
        }
        // type alias built from another project model via intersection
        for (const m of src.matchAll(
          /^export\s+type\s+\w+\s*(?:<[^>]*>)?\s*=\s*([^;]+);/gm,
        )) {
          if (!/&/.test(m[1])) continue;
          const parts = m[1].split("&").map(bare).filter(Boolean);
          if (parts.some(isModelType))
            push(
              ctx.lineOf(src, m.index),
              ctx.lineAt(src, m.index).trim(),
              "model built from another model via intersection (inline the fields into a standalone model)",
            );
        }
      });
    },
  },

  // ── Domain ──
  {
    id: "domain-model-conventions",
    cat: "Domain",
    impact: "HIGH",
    applies: hasLayers,
    check: (ctx) => {
      const re = under(ctx, "domain/model/");
      return [
        ...ctx.fileHits(
          (f) => re.test(f) && /\/index\.tsx?$/.test(f),
          "barrel index in domain/model",
        ),
        ...ctx.fileCheckAll(
          new RegExp(`${re.source}.*\.domain-model\.ts$`),
          (src, f, push) => {
            const tops = topLevel(src);
            const main =
              tops.find(
                (t) => t.kind === "interface" && /DomainModel$/.test(t.name),
              ) || tops.find((t) => t.kind === "interface");
            if (!main) {
              const t = tops[0];
              if (t)
                push(
                  ctx.lineOf(src, t.index),
                  `${t.kind} ${t.name}`,
                  "main domain model must be an exported interface XDomainModel",
                );
              return;
            }
            if (!/DomainModel$/.test(main.name))
              push(
                ctx.lineOf(src, main.index),
                main.name,
                "symbol without DomainModel suffix",
              );
            for (const t of tops) {
              if (t === main) continue;
              if (t.kind === "namespace" && t.name === main.name) continue; // declaration merging: allowed
              push(
                ctx.lineOf(src, t.index),
                `${t.kind} ${t.name}`,
                t.kind === "namespace"
                  ? `namespace must have the main interface name (${main.name})`
                  : `move into 'export namespace ${main.name} { … }' below the main interface`,
              );
            }
            ctx.lines(src).forEach((l, i) => {
              if (/^\s+(readonly\s+)?\w+\??\s*:\s*(Array<\s*)?\{/.test(l))
                push(
                  i + 1,
                  l,
                  `inline object type (declare it in namespace ${main.name})`,
                );
            });
          },
        ),
        ...ctx.grep(re, /^\s*[a-z]+_[a-z0-9_]+\??:/, {
          note: "snake_case transport field",
        }),
        ...ctx.grep(
          new RegExp(`^${esc(ctx.S)}/`),
          /from '[^']*\/domain\/model'/,
          { note: "import through domain/model barrel" },
        ),
      ];
    },
  },
  {
    id: "domain-gateway-conventions",
    cat: "Domain",
    impact: "HIGH",
    applies: hasLayers,
    check: (ctx) => {
      const re = under(ctx, "domain/gateway/");
      return [
        ...ctx.grep(re, /\):\s*Promise</, {
          not: /Promise<\s*Result</,
          note: "return is not Promise<Result<…>>",
        }),
      ];
    },
  },

  // ── Data ──
  {
    id: "data-model-conventions",
    cat: "Data",
    impact: "HIGH",
    applies: hasLayers,
    check: (ctx) => {
      const re = under(ctx, "data/api/model/");
      return [
        ...ctx.grep(
          new RegExp(`${re.source}.*\.data-model\.ts$`),
          /^export namespace \w+/,
          { not: /DataModel\s*\{/, note: "namespace without DataModel suffix" },
        ),
        ...ctx.fileCheckAll(
          new RegExp(`${re.source}.*\.data-model\.ts$`),
          (src, f, push) => {
            const tops = topLevel(src);
            const main = tops.find((t) => /DataModel$/.test(t.name)) || tops[0];
            const hasTransport = /\b(Request|Response)\b/.test(src);
            if (
              main &&
              main.kind === "namespace" &&
              /(Request|Response|Result|Reply)/.test(main.name)
            )
              push(
                ctx.lineOf(src, main.index),
                `namespace ${main.name}`,
                "transport word in main namespace name: name it after the concept (Request/Response belong to nested namespaces)",
              );
            if (main && hasTransport && main.kind !== "namespace")
              push(
                ctx.lineOf(src, main.index),
                `${main.kind} ${main.name}`,
                "has Request/Response: main model must be a namespace",
              );
            for (const t of tops)
              if (
                t !== main &&
                !(t.kind === main?.kind && t.name === main?.name) &&
                !/(Request|Response)$/.test(t.name)
              )
                push(
                  ctx.lineOf(src, t.index),
                  `${t.kind} ${t.name}`,
                  `move into namespace ${main ? main.name : "XDataModel"}`,
                );
            ctx.lines(src).forEach((l, i) => {
              if (/\b(interface|type)\s+\w*(Request|Response)\b/.test(l))
                push(
                  i + 1,
                  l.trim(),
                  "Request/Response must be a namespace (with Payload + nested interfaces)",
                );
              if (/\b(interface|type)\s+DataModel\b/.test(l))
                push(
                  i + 1,
                  l.trim(),
                  "undirected payload (interface DataModel): ask Request vs Response, then nest its fields as Payload",
                );
              if (/^\s+(readonly\s+)?\w+\??\s*:\s*(Array<\s*)?\{/.test(l))
                push(
                  i + 1,
                  l,
                  "inline object type (declare a nested interface)",
                );
            });
          },
        ),
      ];
    },
  },
  {
    id: "data-mapper-conventions",
    cat: "Data",
    impact: "HIGH",
    applies: hasLayers,
    check: (ctx) => {
      const re = under(ctx, "data/mapper/");
      const mapperObject = /export const \w*Mapper\s*(:[^=]+)?=\s*\{/;
      return [
        ...ctx.fileHits(
          (f) =>
            re.test(f) &&
            /(model|request|response|-ui)[^/]*\.mapper\.ts$/.test(basename(f)),
          "model/transport suffix in mapper name",
        ),
        ...ctx.grep(re, /^export (const|function) (\w+)/, {
          not: /^export (const|function) (\w*Mapper|toDomainModel|toDataModel)\b/,
          note: "exports a helper (keep it private)",
        }),
        ...mapperKeys(ctx, re, /^(toDomainModel|toDataModel)$/),
        ...mapperReturnOrder(ctx, re),
        // every data mapper MUST expose its contract through an export const XMapper = { … } object
        ...ctx.fileCheck(
          re,
          (src) =>
            !/\btoDomainModel\b|\btoDataModel\b/.test(src) &&
            "mapper without a toDomainModel/toDataModel contract",
        ),
        ...ctx.fileCheck(
          re,
          (src) =>
            /\btoDomainModel\b|\btoDataModel\b/.test(src) &&
            !mapperObject.test(src) &&
            "contract not exposed via export const XMapper = { … } (wrap it in a mapper object)",
        ),
      ];
    },
  },
  {
    id: "data-gateway-impl-conventions",
    cat: "Data",
    impact: "HIGH",
    applies: hasLayers,
    check: (ctx) => {
      const re = new RegExp(`^${esc(ctx.P)}/data/gateway/.*\\.impl\\.ts$`);
      return [
        ...ctx.grep(re, /Result\.success\(\s*\{/, {
          note: "inline mapping (use Mapper.toDomainModel)",
        }),
        ...ctx.grep(
          re,
          /Result\.success\(\s*(response|res|data)(\.data)?\s*\)/,
          { note: "returns transport payload" },
        ),
        ...ctx.grep(re, /Result<\s*\w*DataModel/, {
          note: "data model leaks in return type",
        }),
        ...writeRequests(ctx, re),
        ...ctx.grep(re, /\b(body|data)\s*:\s*(\{|JSON\.stringify\(\s*\{)/, {
          note: "request body as object literal (use Mapper.toDataModel)",
        }),
      ];
    },
  },

  // ── Presentation ──
  {
    id: "presentation-screen-conventions",
    cat: "Presentation",
    impact: "CRITICAL",
    applies: hasLayers,
    check: (ctx) => {
      const screens = under(ctx, "presentation/screens/");
      return [
        ...ctx.fileHits(
          (f) =>
            screens.test(f) &&
            /creen[^/]*\.tsx$/.test(basename(f)) &&
            !/\.screen\.tsx$/.test(basename(f)),
          "screen file must end in .screen.tsx",
        ),
      ];
    },
  },
  {
    id: "presentation-ui-model-conventions",
    cat: "Presentation",
    impact: "CRITICAL",
    applies: hasLayers,
    heuristic: true,
    check: (ctx) => {
      const pres = under(ctx, "presentation/");
      return [
        ...ctx.fileCheck(
          new RegExp(
            `^${esc(ctx.P)}/presentation/screens/[^/]+/model/[^/]+\\.model\\.ts$`,
          ),
          (src, f) =>
            !/-ui\.model\.ts$/.test(f) &&
            /export (interface|namespace|type) \w+UiModel\b|^\s*export interface \w*UiModel\b/m.test(
              src,
            ) &&
            "UI model in .model.ts (use .ui-model.ts; .model.ts only for FormFields / component-local models)",
        ),
        ...ctx.grep(/\.ui-model\.ts$/, /^export (interface|namespace) \w+/, {
          not: /UiModel(\s|\{|$|<)/,
          note: "symbol without UiModel suffix",
        }),
      ];
    },
  },
  {
    id: "presentation-ui-mapper-conventions",
    cat: "Presentation",
    impact: "CRITICAL",
    applies: hasLayers,
    check: (ctx) => {
      const re = new RegExp(
        `^${esc(ctx.P)}/presentation/screens/.*/mapper/[^/]+\\.mapper\\.ts$`,
      );
      const staticList = /^export const \w+\s*:\s*\w+(\[\]|<)/m;
      const mapperObject = /export const \w*Mapper\s*(:[^=]+)?=\s*\{/;
      return [
        ...ctx.fileHits(
          (f) => re.test(f) && /(ui-model|-ui)\.mapper\.ts$/.test(f),
          "model suffix in mapper name",
        ),
        ...ctx.grep(re, /^export (const|function) (\w+)/, {
          not: /^export (const|function) (\w*Mapper|toUiModel)\b|^export const \w+: \w+\[\] = \[/,
          note: "exports a non-toUiModel symbol",
        }),
        ...mapperKeys(ctx, re, /^(toUiModel|toDataModel)$/),
        ...mapperReturnOrder(ctx, re),
        ...ctx.grep(re, /^export const \w+: \w+\[\] = \[/, {
          note: "static list in mapper/ (move to values)",
        }),
        // every UI mapper MUST expose its contract through an export const XMapper = { … } object
        ...ctx.fileCheck(
          re,
          (src) =>
            !/\btoUiModel\b|\btoDataModel\b/.test(src) &&
            !staticList.test(src) &&
            "mapper without a toUiModel/toDataModel contract",
        ),
        ...ctx.fileCheck(
          re,
          (src) =>
            /\btoUiModel\b|\btoDataModel\b/.test(src) &&
            !mapperObject.test(src) &&
            "contract not exposed via export const XMapper = { … } (wrap it in a mapper object)",
        ),
      ];
    },
  },
  {
    id: "presentation-view-model-conventions",
    cat: "Presentation",
    impact: "CRITICAL",
    applies: hasLayers,
    heuristic: true,
    check: (ctx) => [
      ...ctx.fileHits(
        (f) =>
          under(ctx, "presentation/").test(f) &&
          /view[-._]?model/i.test(basename(f)) &&
          (!/^[a-z0-9]+(-[a-z0-9]+)*\.view-model\.ts$/.test(basename(f)) ||
            /^use-/.test(basename(f)) ||
            /-use\.view-model\.ts$/.test(basename(f))),
        "view-model file must be <screen>.view-model.ts",
      ),
      ...ctx.grep(
        under(ctx, "presentation/"),
        /^export (const|function) (?!use[A-Z])\w*ViewModel\b/,
        {
          note: "view-model hook definition must be use<Screen>ScreenViewModel (React hook, use prefix)",
        },
      ),
      ...ctx.grep(IS_VIEW_MODEL, /\.value(\s|,|;|\))/, {
        fileHas: /Gateway/,
        not: /toUiModel|Mapper/,
        note: "gateway result stored without toUiModel",
      }),
      ...ctx.grep(/\.ui-state\.ts$/, /\b\w+DomainModel\b/, {
        note: "domain model in UiState",
      }),
      ...ctx.grep(/\.ui-state\.ts$/, /\bServiceError\b/, {
        note: "ServiceError in UiState (map it to an error UiModel)",
      }),
      ...(() => {
        return ctx.fileCheckAll(IS_VIEW_MODEL, (src, _file, push) => {
          if (!/Gateway/.test(src)) {
            return;
          }

          const ignoredRanges = ctx
            .blocks(src, /\b\w+Mapper\.to(Ui|Data)Model\s*\(/)
            .map((block) => ({
              startLine: block.line,
              endLine: ctx.lineOf(src, block.end),
            }));

          const isIgnoredLine = (line) =>
            ignoredRanges.some(
              (range) => line >= range.startLine && line <= range.endLine,
            );

          ctx.lines(src).forEach((text, index) => {
            const line = index + 1;
            if (
              !isIgnoredLine(line) &&
              /\.value\.\w+/.test(text) &&
              !/\.value\.(length|map|success|isSuccess)\b/.test(text) &&
              // comparar o ramificar con un campo no lo copia al estado
              !/[!=]==?|^\s*(?:\}\s*else\s+)?(?:if|while)\s*\(/.test(text)
            ) {
              push(
                line,
                text,
                "domain fields copied into the state (create UiModel + toUiModel)",
              );
            }
          });
        });
      })(),
      ...ctx.grep(IS_VIEW_MODEL, /[gG]ateway\w*\.\w+\(\s*(\{|\.\.\.)/, {
        note: "gateway input built inline (use Mapper.toDataModel)",
      }),
    ],
  },

  // ── Presentation structure ──
  {
    id: "screen-components-conventions",
    cat: "Presentation structure",
    impact: "HIGH",
    applies: hasLayers,
    check: (ctx) => {
      const hits = [];
      const seen = new Set();
      for (const f of ctx.files) {
        if (!f.startsWith(`${ctx.P}/`)) continue;
        if (/\/components\//.test(f) && !/\/screens\//.test(f)) {
          const d = f.slice(0, f.indexOf("/components/") + 11);
          if (!seen.has(d)) {
            seen.add(d);
            hits.push(fileHit(f, d, "components/ outside screens/"));
          }
          continue;
        }
        const m = f.match(
          /^(.*\/screens\/(?:.*\/)?components\/[^/]+)\/[^/]+\.tsx$/,
        );
        if (m && !seen.has(m[1])) {
          seen.add(m[1]);
          const names = ctx.ls(m[1]);
          // a component with no params (`() =>`) needs no props file
          const takesProps = names
            .filter((n) => /\.tsx$/.test(n))
            .some((n) =>
              /export\s+(?:const\s+[A-Z]\w*\s*(?::[^=]+)?=\s*(?:[\w.]+\(\s*)?(?:function\s*\w*\s*)?|function\s+[A-Z]\w*\s*(?:<[^>]*>)?\s*)\(\s*[^)\s]/.test(
                ctx.read(`${m[1]}/${n}`) || "",
              ),
            );
          if (takesProps && !names.some((n) => /\.props\.tsx?$/.test(n)))
            hits.push(fileHit(f, m[1], "component without <comp>.props.ts"));
        }
        if (/\/screens\/.*\.styles?\.ts$/.test(f))
          hits.push(
            fileHit(
              f,
              basename(f),
              "separate styles file (styles are collocated in the .tsx)",
            ),
          );
      }
      return hits;
    },
  },
  {
    id: "screen-decomposition-conventions",
    cat: "Presentation structure",
    impact: "MEDIUM",
    applies: hasLayers,
    heuristic: true,
    check: (ctx) => {
      const n = (k, d) => Number(ctx.profile[k]) || d;
      const lim = {
        lines: n("max_component_lines", 200),
        jsx: n("max_jsx_elements", 40),
        state: n("max_state_hooks", 4),
        handlers: n("max_handlers", 6),
      };
      const target = new RegExp(
        `^(${esc(ctx.P)}/presentation/screens/.*|${esc(ctx.S)}/public/[^/]+)\\.tsx$`,
      );
      return ctx.fileCheckAll(target, (src, f, push) => {
        // lines of code without imports, comments, blanks and the StyleSheet block
        let code = src.replace(/\/\*[\s\S]*?\*\//g, "");
        const ss = code.search(/StyleSheet\.create\s*\(/);
        if (ss >= 0) {
          const end = matchClose(code, code.indexOf("(", ss));
          if (end > 0) code = code.slice(0, ss) + code.slice(end + 1);
        }
        const loc = code
          .split("\n")
          .filter(
            (l) =>
              l.trim() && !/^\s*(\/\/|import\b|\} from |export \* )/.test(l),
          ).length;
        const jsx = (
          src.match(/(^|[\s({>?:&|=,])<([A-Z][\w.]*|[a-z]+)(?=[\s/>])/gm) || []
        ).length;
        const state = (src.match(/\buse(State|Reducer)\s*[<(]/g) || []).length;
        const handlers = (
          src.match(/\b(const|function)\s+(handle|on)[A-Z]\w*\s*[=(]/g) || []
        ).length;
        const over = [
          loc > lim.lines && `${loc} lines (>${lim.lines})`,
          jsx > lim.jsx && `${jsx} JSX elements (>${lim.jsx})`,
          state > lim.state && `${state} useState/useReducer (>${lim.state})`,
          handlers > lim.handlers && `${handlers} handlers (>${lim.handlers})`,
        ].filter(Boolean);
        if (over.length)
          push(1, basename(f), `split candidate: ${over.join(", ")}`);
        // renderX() helpers inside components
        for (const m of src.matchAll(
          /^\s+(const|function)\s+(render(?!Item\b|SectionHeader\b|SectionFooter\b)[A-Z]\w*)\b/gm,
        ))
          push(
            ctx.lineOf(src, m.index),
            m[0].trim(),
            "render function inside a component (make it a subcomponent)",
          );
        // long pure functions inside a component body (util candidates)
        for (const m of src.matchAll(
          /^ {2,}const ([a-z]\w*)\s*=\s*(?:useCallback\()?\(([^)]*)\)\s*(?::\s*[^=]+)?=>\s*\{/gm,
        )) {
          const open = m.index + m[0].length - 1;
          const close = matchClose(src, open);
          if (close < 0) continue;
          const body = src.slice(open, close);
          if (
            body.split("\n").length > 9 &&
            !/\buse[A-Z]\w*\(|\bset[A-Z]\w*\(|navigation\.|[gG]ateway|await\b|dispatch\(|\.current\b/.test(
              body,
            )
          )
            push(
              ctx.lineOf(src, m.index),
              `const ${m[1]} = (…) => { … }`,
              "long pure function inside a component (util candidate)",
            );
        }
      });
    },
  },
  {
    id: "hooks-conventions",
    cat: "Presentation structure",
    impact: "HIGH",
    applies: hasLayers,
    check: (ctx) => {
      const pres = under(ctx, "presentation/");
      return [
        ...ctx.fileHits(
          (f) =>
            pres.test(f) &&
            /\/hooks\/[^/]+\.tsx?$/.test(f) &&
            !/^use[A-Z]/.test(basename(f)),
          "hook file without use prefix",
        ),
        ...ctx.grep(
          new RegExp(`${pres.source}.*\\/use[A-Z][^/]*\\.tsx?$`),
          /^export (const|function) [a-z]\w*/,
          {
            not: /^export (const|function) use[A-Z]/,
            note: "exported hook without use prefix",
          },
        ),
        ...ctx.fileCheck(
          new RegExp(`${pres.source}.*\\/use[A-Z][^/]*\\.tsx$`),
          (src) =>
            !/<\/|<[A-Z][\w.]*[\s/>]|return \(\s*</.test(src) &&
            ".tsx without JSX (use .ts)",
        ),
        ...ctx.fileHits(
          (f) =>
            pres.test(f) &&
            /\/use[A-Z][^/]*\.tsx?$/.test(f) &&
            !/\/hooks\//.test(f),
          "hook outside a hooks/ folder",
        ),
      ];
    },
  },
  {
    id: "utils-conventions",
    cat: "Presentation structure",
    impact: "MEDIUM",
    applies: hasLayers,
    check: (ctx) => {
      const pres = under(ctx, "presentation/");
      const utils = new RegExp(`${pres.source}.*\\.utils\\.ts$`);
      return [
        ...ctx.fileHits(
          (f) => utils.test(f) && !/\/utils\//.test(f),
          "utils outside a utils/ folder",
        ),
        ...ctx.fileHits(
          (f) =>
            pres.test(f) &&
            /utils[-.]?params\.ts$/i.test(basename(f)) &&
            !/\.utils-params\.ts$/.test(basename(f)),
          "params file must be <name>.utils-params.ts (kebab-case, not .utils.params.ts)",
        ),
        ...ctx.grep(utils, /export default/, {
          note: "default export in utils",
        }),
        ...ctx.grep(utils, /\buse(State|Effect|Ref|Callback|Memo|Context)\(/, {
          note: "React hook inside utils (make it a hook)",
        }),
        ...ctx.fileCheck(
          new RegExp(`${pres.source}.*\.utils-params\.ts$`),
          (src) =>
            !/UtilsParams/.test(src) && "params without XUtilsParams namespace",
        ),
        ...ctx.files
          .filter(
            (f) =>
              utils.test(f) &&
              !ctx.exists(f.replace(/\.utils\.ts$/, ".utils-params.ts")),
          )
          .map((f) =>
            fileHit(
              f,
              basename(f).replace(".utils.ts", ".utils-params.ts"),
              "missing sibling <name>.utils-params.ts",
            ),
          ),
        ...ctx.grep(
          utils,
          /^export (const \w+\s*=\s*(async\s*)?\(|(async\s+)?function \w+\s*\()\s*[a-z_$][\w$]*\s*[?:,)]/,
          { note: "positional parameters (use one XUtilsParams.Fn object)" },
        ),
        ...ctx.grep(
          utils,
          /^export (const \w+\s*=\s*(async\s*)?\(|(async\s+)?function \w+\s*\()\s*\{[^}]*\}\s*:\s*(\{|[A-Z]\w*\b(?!\.))/,
          {
            not: /UtilsParams\./,
            note: "params not typed with XUtilsParams.Fn",
          },
        ),
      ];
    },
  },
  {
    id: "contexts-provider-conventions",
    cat: "Presentation structure",
    impact: "HIGH",
    applies: hasLayers,
    check: (ctx) => [
      ...ctx.grep(under(ctx, "presentation/screens/"), /\buseContext\(/, {
        note: "raw useContext in screens (use a contexts/hooks accessor)",
      }),
      ...ctx.files.filter(
        (f) =>
          under(ctx, "presentation/contexts/").test(f) &&
          /\.tsx$/.test(f) &&
          !/\/(hooks|state)\//.test(f) &&
          !/\.(context|provider|provider\.props)\.tsx$/.test(f),
        "role suffix must be .context/.provider/.provider.props",
      ),
    ],
  },
  {
    id: "contexts-state-conventions",
    cat: "Presentation structure",
    impact: "HIGH",
    applies: hasLayers,
    check: (ctx) => {
      const hits = ctx.fileHits(
        (f) =>
          /\.(state|state-impl)\.ts$/.test(f) &&
          !/\/contexts\/state\//.test(f) &&
          // UiState del view-model de una pantalla: no es estado de contexto
          !(
            /\/screens\//.test(f) &&
            /^export (interface|type) \w+UiState\b/m.test(ctx.read(f) || "")
          ),
        "state contract outside contexts/state/",
      );
      hits.push(
        ...ctx.grep(
          under(ctx, "presentation/contexts/state/"),
          /\b\w+(UiModel|DataModel|UiState)\b/,
          { note: "context state must hold domain models only" },
        ),
      );
      for (const f of ctx.files.filter((x) =>
        /\/contexts\/provider\/[^/]+\.provider\.props\.tsx?$/.test(x),
      )) {
        const props = ctx.read(f) || "";
        const prov =
          ctx.read(f.replace(/\.provider\.props\.tsx?$/, ".provider.tsx")) ||
          "";
        if (
          /ProviderState\b/.test(props) &&
          /new \w*ProviderStateImpl\(/.test(prov)
        )
          hits.push(
            fileHit(
              f,
              basename(f),
              "double ownership: state injected AND created by the provider",
            ),
          );
      }
      return hits;
    },
  },
  {
    id: "navigation-conventions",
    cat: "Presentation structure",
    impact: "HIGH",
    applies: hasLayers,
    check: (ctx) => {
      const nav = under(ctx, "presentation/navigation/");
      return [
        ...ctx.files.filter(
          (f) => nav.test(f) && !/\.(navigator\.tsx|params\.ts)$/.test(f),
          "must be *.navigator.tsx / *.params.ts",
        ),
        ...ctx.grep(nav, /from '\.\.\/screens\//, {
          not: /\.screen'|\.ui-model'/,
          note: "screen import not <name>.screen",
        }),
        ...ctx.fileCheck(
          /\.navigator\.tsx$/,
          (src) =>
            /\bawait\b|\w+Gateway\w*\.\w+\(|useEffect\(/.test(src) &&
            "business logic in navigator",
        ),
      ];
    },
  },
  {
    id: "navigation-structure-conventions",
    cat: "Presentation structure",
    impact: "MEDIUM",
    applies: hasLayers,
    check: (ctx) =>
      ctx.fileCheck(
        under(ctx, "presentation/"),
        (src, f) =>
          /create(?:Native)?(?:Stack|Tab|Drawer)Navigator\s*\(/.test(src) &&
          !/\/presentation\/navigation\//.test(f) &&
          "navigator created outside presentation/navigation/",
      ),
  },
  {
    id: "values-conventions",
    cat: "Presentation structure",
    impact: "MEDIUM",
    applies: hasLayers,
    heuristic: true,
    check: (ctx) => {
      const V = ctx.profile.values_root || `${ctx.P}/values`;
      const code = new RegExp(`^(${esc(ctx.P)}|${esc(ctx.S)}/public)/`);
      const ui = new RegExp(
        `^(${esc(ctx.P)}/presentation|${esc(ctx.S)}/public)/`,
      );
      const notValues = (h) => !h.file.startsWith(`${V}/`);
      const skip = /^\s*(import |export \* |\/\/|\*)/;
      const isStringsFactory = (file) =>
        /(?:^|\/|\\)values\/(?:[^/\\]+\/)*strings\.(ts|tsx)$/.test(file);
      return [
        ...ctx.grep(
          new RegExp(`${ui.source}.*\\.tsx$`),
          />\s*[A-Za-zÁÉÍÓÚáéíóúñÑ¿¡][^<>{}]{2,}</,
          {
            not: /strings\./,
            note: "screen text literal in JSX (values/strings)",
          },
        ),
        ...ctx.grep(
          ui,
          /\b(title|label|text|placeholder|subtitle|description|message|errorText|helperText|accessibilityLabel|accessibilityHint|buttonText|caption|header)\s*(=|:)\s*['"`](?:\$\{[^}]*\}|[^'"`$])*?[A-Za-zÁÉÍÓÚáéíóúñ]/,
          { not: skip, note: "screen text literal in prop (values/strings)" },
        ),
        ...ctx
          .grep(code, /(^|[^'"\\])(''|"")(?!['"])/, {
            not: skip,
            note: "empty string → strings.common.empty",
          })
          .filter(notValues),
        ...ctx
          .grep(
            code,
            /(?:^|[=(,:?!&|[]|\breturn)\s*\/(?![*/\s])(?:\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+\/[dgimsuy]*(?=\s*(?:[.,;)\]}]|$))|new RegExp\(\s*['"`]/,
            { not: skip, note: "regex literal (values/regex)" },
          )
          .filter(notValues),
        ...ctx
          .grep(
            code,
            /['"`](DD|dd|D|d)[/.\-](MM|M|MMM|MMMM)[/.\-](YYYY|yyyy|YY|yy)['"`]|['"`](YYYY|yyyy)[/.\-]MM[/.\-](DD|dd)['"`]|['"`](HH|hh|H|h):mm(:ss)?( ?[aA])?['"`]|toLocale(Date|Time)?String\([^)]*\{|Intl\.DateTimeFormat\([^)]*\{/,
            { not: skip, note: "date format literal (values/dates)" },
          )
          .filter(notValues),
        ...ctx
          .grep(new RegExp(`^${esc(V)}/`), /=>|\bfunction\b/, {
            note: "logic inside values/",
          })
          .filter((h) => !isStringsFactory(h.file)),
      ];
    },
  },
  {
    id: "schemas-conventions",
    cat: "Presentation structure",
    impact: "MEDIUM",
    applies: (ctx) => ctx.has("yup") || "yup not in package.json",
    check: (ctx) => {
      const pres = under(ctx, "presentation/");
      return [
        ...ctx.fileHits(
          (f) =>
            pres.test(f) &&
            /chema/i.test(basename(f)) &&
            !/\.schema\.ts$/.test(f),
          "must be <screen>.schema.ts",
        ),
        ...ctx.fileCheck(
          pres,
          (src, f) =>
            /\byup\.object\(/.test(src) &&
            !/createYupSchema/.test(src) &&
            !/create-yup\.schema\.ts$/.test(f) && {
              line:
                ctx.lines(src).findIndex((l) => /yup\.object\(/.test(l)) + 1,
              text: "yup.object(",
              note: "schema not wrapped with createYupSchema<FormFields>",
            },
        ),
        ...ctx.grep(
          pres,
          /\.(required|min|max|matches|oneOf|email)\([^)]*['"][A-Za-zÁÉÍÓÚáéíóúñ]/,
          {
            fileHas: /\byup\b/,
            note: "inline validation message (use values/strings)",
          },
        ),
        ...ctx.grep(
          under(ctx, "presentation/schemas/"),
          /\buse(State|Effect)\(|navigation\.|await /,
          { note: "side effect in schema module" },
        ),
      ];
    },
  },
  {
    id: "forms-conventions",
    cat: "Presentation structure",
    impact: "HIGH",
    applies: (ctx) =>
      ctx.has("react-hook-form") ||
      ctx.files.some((f) => /useForm\(/.test(ctx.read(f) || "")) ||
      "no react-hook-form",
    check: (ctx) => {
      const hits = [];
      const dirs = new Set();
      for (const f of ctx.files) {
        if (!under(ctx, "presentation/screens/").test(f)) continue;
        const src = ctx.read(f) || "";
        if (!/\buseForm\b/.test(src)) continue;
        const m = f.match(/^(.*\/screens\/[^/]+)\//);
        if (!m || dirs.has(m[1])) continue;
        dirs.add(m[1]);
        const names = ctx.ls(m[1]);
        const missing = [
          !names.some((n) => /\.schema\.ts$/.test(n)) && "schema",
          !names.some((n) => /\.view-model\.ts$/.test(n)) &&
            "view-model (<screen>.view-model.ts)",
          !ctx.ls(`${m[1]}/model`).some((n) => /\.model\.ts$/.test(n)) &&
            "model/",
        ].filter(Boolean);
        if (missing.length)
          hits.push(fileHit(f, m[1], `form missing: ${missing.join(", ")}`));
      }
      hits.push(
        ...ctx.grep(under(ctx, "presentation/"), /useForm(<any>|\()/, {
          note: "useForm not typed with <Feature>FormFields",
        }),
      );
      hits.push(
        ...ctx.grep(/\.screen\.tsx$/, /\buseState\b/, {
          fileHas: /\buseForm\b/,
          not: /useState<Record<|^\s*import\b/,
          note: "manual field state next to RHF",
        }),
      );
      const used = ctx.files.some((f) => /\buseForm\b/.test(ctx.read(f) || ""));
      if (used)
        for (const d of ["react-hook-form", "yup", "@hookform/resolvers"])
          if (!ctx.runtime[d])
            hits.push(
              fileHit(
                "package.json",
                d,
                `${d} missing from runtime dependencies`,
              ),
            );
      return hits;
    },
  },
  {
    id: "forms-dynamic-conventions",
    cat: "Presentation structure",
    impact: "HIGH",
    applies: (ctx) => ctx.has("react-hook-form") || "no react-hook-form",
    check: (ctx) => [
      ...ctx
        .grep(under(ctx, "presentation/screens/"), /\bcreateYupSchema\b/, {
          not: /^import /,
          note: "schema factory outside <screen>.schema.ts",
        })
        .filter((h) => !/\.schema\.ts$/.test(h.file)),
      ...ctx.grep(under(ctx, "presentation/screens/"), /useState<Record</, {
        fileHas: /\buseForm\b/,
        note: "parallel field state for runtime fields",
      }),
    ],
  },

  // ── Public ──
  {
    id: "public-api-conventions",
    cat: "Public",
    impact: "CRITICAL",
    applies: (ctx) => ctx.exists(`${ctx.S}/public`) || `no ${ctx.S}/public`,
    check: (ctx) => {
      const hits = [];
      const touched =
        ctx.scopeIsFull ||
        ctx.inScope(new RegExp(`^${esc(ctx.S)}/(index\\.tsx?|public/)`));
      if (!touched) return hits;
      const idx =
        ctx.read(`${ctx.S}/index.tsx`) ?? ctx.read(`${ctx.S}/index.ts`);
      if (idx != null && !/export \* from '\.\/public'/.test(idx))
        hits.push(
          fileHit(
            `${ctx.S}/index.tsx`,
            "index",
            "root barrel must re-export ./public",
          ),
        );
      (idx || "").split("\n").forEach((l, i) => {
        if (/from '\.\/private/.test(l))
          hits.push({
            file: `${ctx.S}/index.tsx`,
            line: i + 1,
            text: l,
            note: "root barrel exports internals",
          });
      });
      const pub = ctx.read(`${ctx.S}/public/index.ts`) || "";
      pub.split("\n").forEach((l, i) => {
        if (/\.\.\/private/.test(l))
          hits.push({
            file: `${ctx.S}/public/index.ts`,
            line: i + 1,
            text: l,
            note: "public barrel exports internals",
          });
      });
      for (const n of ctx
        .ls(`${ctx.S}/public`)
        .filter((x) => /\.tsx$/.test(x))) {
        const src = ctx.read(`${ctx.S}/public/${n}`) || "";
        ctx.lines(src).forEach((l, i) => {
          if (/\buse(State|Effect)\(|\bfetch\(|\w+Gateway\w*\.\w+\(/.test(l))
            hits.push({
              file: `${ctx.S}/public/${n}`,
              line: i + 1,
              text: l,
              note: "logic in public component",
            });
        });
      }
      return hits;
    },
  },
];

// write calls (post/put/patch) must send a request built by Mapper.toDataModel
function splitArgs(text) {
  const args = [];
  let depth = 0;
  let q = null;
  let cur = "";
  for (let i = 1; i < text.length - 1; i++) {
    const c = text[i];
    if (q) {
      cur += c;
      if (c === "\\") {
        cur += text[++i];
      } else if (c === q) q = null;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") {
      q = c;
      cur += c;
      continue;
    }
    if ("({[".includes(c)) depth++;
    else if (")}]".includes(c)) depth--;
    if (c === "," && depth === 0) {
      args.push(cur.trim());
      cur = "";
    } else cur += c;
  }
  if (cur.trim()) args.push(cur.trim());
  return args;
}
function writeRequests(ctx, fileRe) {
  const hits = [];
  for (const f of ctx.of(fileRe)) {
    const src = ctx.read(f) || "";
    for (const b of ctx.blocks(src, /\.(post|put|patch)\s*(<[^>(]*>)?\s*\(/)) {
      const body = splitArgs(b.text)[1];
      if (!body || /toDataModel\(/.test(body)) continue;
      let note = null;
      if (/^[{[]/.test(body))
        note = "object literal as request (use Mapper.toDataModel)";
      else if (/^\.\.\./.test(body))
        note = "spread as request (use Mapper.toDataModel)";
      else if (/^[A-Za-z_$][\w$]*$/.test(body)) {
        const built = new RegExp(
          `\\b(const|let)\\s+${body}\\b[^=]*=\\s*[\\w.]*toDataModel\\(|\\b${body}\\s*:\\s*[\\w.]*DataModel\\b`,
        ).test(src);
        if (!built) note = `request '${body}' not built by Mapper.toDataModel`;
      } else note = "request expression not built by Mapper.toDataModel";
      if (note)
        hits.push({
          file: f,
          line: b.line,
          text: ctx.lines(src)[b.line - 1],
          note,
        });
    }
  }
  return hits;
}

// keys of `export const XMapper = { … }` objects that are not part of the allowed contract
function mapperKeys(ctx, fileRe, allowed) {
  const hits = [];
  for (const f of ctx.of(fileRe)) {
    const src = ctx.read(f) || "";
    const m = src.match(/export const \w+Mapper\s*(:\s*[\w<>, ]+)?=\s*\{/);
    if (!m) continue;
    const open = src.indexOf("{", m.index + m[0].length - 1);
    let depth = 0;
    for (let i = open; i < src.length; i++) {
      const c = src[i];
      if (c === "{" || c === "(" || c === "[") depth++;
      else if (c === "}" || c === ")" || c === "]") {
        depth--;
        if (!depth) break;
      } else if (
        depth === 1 &&
        /[A-Za-z_]/.test(c) &&
        /[\s,{]/.test(src[i - 1])
      ) {
        const km = src.slice(i).match(/^(\w+)\s*(\(|:)/);
        if (km && !allowed.test(km[1]))
          hits.push({
            file: f,
            line: ctx.lineOf(src, i),
            text: km[1],
            note: "non-contract method in mapper object",
          });
        if (km) i += km[1].length - 1;
      }
    }
  }
  return hits;
}

// immediate (depth-1) keys of the object literal between `open` and `close`
// advance past one value expression up to the next top-level `,` or the
// enclosing `}` (balances (), {}, [], strings and comments)
function skipValue(src, i, limit) {
  let depth = 0,
    quote = null;
  for (; i < limit; i++) {
    const c = src[i];
    if (quote) {
      if (c === "\\") {
        i++;
        continue;
      }
      if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") {
      quote = c;
      continue;
    }
    if (c === "/" && src[i + 1] === "/") {
      const nl = src.indexOf("\n", i);
      if (nl < 0) return limit;
      i = nl;
      continue;
    }
    if (c === "/" && src[i + 1] === "*") {
      const e = src.indexOf("*/", i + 2);
      if (e < 0) return limit;
      i = e + 1;
      continue;
    }
    if (c === "(" || c === "{" || c === "[") depth++;
    else if (c === ")" || c === "}" || c === "]") {
      if (depth === 0) return i;
      depth--;
    } else if (c === "," && depth === 0) return i;
  }
  return limit;
}

// recurse into object literals nested inside an array value
function scanArrayObjects(ctx, src, open, close, push) {
  let quote = null;
  for (let i = open + 1; i < close; i++) {
    const c = src[i];
    if (quote) {
      if (c === "\\") {
        i++;
        continue;
      }
      if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") {
      quote = c;
      continue;
    }
    if (c === "{") {
      const e = matchClose(src, i);
      if (e > 0) {
        checkObjectOrder(ctx, src, i, e, push);
        i = e;
      }
    } else if (c === "[") {
      const e = matchClose(src, i);
      if (e > 0) {
        scanArrayObjects(ctx, src, i, e, push);
        i = e;
      }
    }
  }
}

// check that the immediate keys of the object literal [open..close] are sorted
// A→Z, then recurse into every nested object literal (values and array items).
// Skips a level that uses a spread or a computed key (order is intentional).
function checkObjectOrder(ctx, src, open, close, push) {
  const keys = [];
  let i = open + 1,
    spread = false,
    computed = false,
    quote = null;
  while (i < close) {
    const c = src[i];
    if (quote) {
      if (c === "\\") {
        i += 2;
        continue;
      }
      if (c === quote) quote = null;
      i++;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") {
      quote = c;
      i++;
      continue;
    }
    if (c === "/" && src[i + 1] === "/") {
      const nl = src.indexOf("\n", i);
      i = nl < 0 ? close : nl + 1;
      continue;
    }
    if (c === "/" && src[i + 1] === "*") {
      const e = src.indexOf("*/", i + 2);
      i = e < 0 ? close : e + 2;
      continue;
    }
    if (/\s|,/.test(c)) {
      i++;
      continue;
    }
    if (src.startsWith("...", i)) {
      spread = true;
      i = skipValue(src, i + 3, close);
      continue;
    }
    if (c === "[") {
      // computed key [expr]: …
      computed = true;
      const e = matchClose(src, i);
      i = e < 0 ? close : e + 1;
      i = skipValue(src, i, close);
      continue;
    }
    const km = src.slice(i).match(/^([A-Za-z_$][\w$]*|\d+|'[^']*'|"[^"]*")/);
    if (!km) {
      i++;
      continue;
    }
    const name = km[1].replace(/^['"]|['"]$/g, "");
    const keyIdx = i;
    i += km[1].length;
    while (i < close && /\s/.test(src[i])) i++;
    keys.push({ name, idx: keyIdx });
    if (src[i] === ":") {
      i++;
      while (i < close && /\s/.test(src[i])) i++;
      if (src[i] === "{") {
        const e = matchClose(src, i);
        if (e > 0) {
          checkObjectOrder(ctx, src, i, e, push);
          i = e + 1;
          continue;
        }
      }
      if (src[i] === "[") {
        const e = matchClose(src, i);
        if (e > 0) {
          scanArrayObjects(ctx, src, i, e, push);
          i = e + 1;
          continue;
        }
      }
    }
    i = skipValue(src, i, close);
  }
  if (!spread && !computed && keys.length >= 2)
    for (let k = 1; k < keys.length; k++)
      if (cmp(keys[k - 1].name, keys[k].name) > 0) {
        push(
          ctx.lineOf(src, keys[k].idx),
          `${keys[k - 1].name} → ${keys[k].name}`,
          "returned model keys not in alphabetical order (A→Z)",
        );
        break;
      }
}

// every object literal returned by a mapper function, checked at all levels
function mapperReturnOrder(ctx, fileRe) {
  const hits = [];
  for (const f of ctx.of(fileRe)) {
    const src = ctx.read(f) || "";
    const re = /\breturn\s*\{/g;
    let m;
    while ((m = re.exec(src))) {
      const open = src.indexOf("{", m.index);
      const close = matchClose(src, open);
      if (close < 0) continue;
      checkObjectOrder(ctx, src, open, close, (line, text, note) =>
        hits.push({ file: f, line, text, note }),
      );
    }
  }
  return hits;
}

run({
  skill: "architecture",
  title: "ARCHITECTURE SCAN",
  rules,
  argv: process.argv.slice(2),
});
