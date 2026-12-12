# Graph Report - App NN  (2026-12-12)

## Corpus Check
- 211 files · ~123,353 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 3, .example 1, .rules 1)

## Summary
- 1539 nodes · 5458 edges · 73 communities (63 shown, 10 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 94 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fa87f987`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- todayIso
- GeneralExpenseFormPage.tsx
- dashboard.ts
- api.ts
- DataApi
- vitest
- support.ts
- model/wallet.ts
- hooks.ts
- OpeningBalancesTab.tsx
- repo.ts
- model/wallet.ts
- Firestore data model (members, settings/workshop, clients, contacts, projects, boxes, movements, generalExpenses, catalog/*, templates, quotes, auditLog)
- Button
- package.json
- AuthProvider.tsx
- quotePdf.ts
- formatEuros
- dependencies
- Reglas del dominio (no romper)
- compilerOptions
- domain/wallet.ts
- model/catalog.ts
- furniture3d.ts
- percent.ts
- FakeDataApi
- compilerOptions
- useQuoteSession.ts
- shopping.ts
- QuoteEditorPage.tsx
- Furniture3D.tsx
- seed-emulator.mjs
- Domain Docs
- .seedClient
- package.json
- theme.ts
- deploy.yml
- Reglas del dominio (no romper)
- scripts
- MovementForm.tsx
- eslint.config.js
- jobs
- deploy
- steps
- env
- with
- Issue tracker: GitHub (gh CLI)
- updates
- projects.ts
- Issue tracker: GitHub
- Ítem canónico
- App-NN Brand Mark (geometric N, black slate + walnut wood on cream)
- tsconfig.json
- Tabla de protecciones (riesgo, protección, prueba)
- Colección members (id = email en minúsculas, active, role)
- formatEuros
- pdf.ts
- Riesgos aceptados (validación parcial, cuota, copia offline, settings/opening)
- Conflicto de edición
- Versión (de presupuesto)
- index.html SPA entry (root div, loads /src/main.tsx)
- Desarrollo local (.env.local, emuladores con dev@taller.test)
- auditLog inmutable de movimientos
- Checklist de la consola Firebase/Google Cloud
- vite.config.ts
- Input
- generalExpenses.ts
- dashboard.test.ts
- quoteTotal.ts
- computeQuote

## God Nodes (most connected - your core abstractions)
1. `FakeDataApi` - 118 edges
2. `Button()` - 84 edges
3. `formatEuros()` - 75 edges
4. `useData()` - 71 edges
5. `DataApi` - 63 edges
6. `Card()` - 61 edges
7. `vitest` - 59 edges
8. `Input()` - 59 edges
9. `react` - 57 edges
10. `todayIso()` - 56 edges

## Surprising Connections (you probably didn't know these)
- `Ganancia estimada del presupuesto` --references--> `computeQuote()`  [EXTRACTED]
  CLAUDE.md → src/domain/quote.ts
- `Apple Touch Icon 180x180 (iOS home-screen icon, split black/walnut N mark)` --semantically_similar_to--> `In-App Logo (faceted N: black slate and walnut wood pieces)`  [INFERRED] [semantically similar]
  public/apple-touch-icon-180x180.png → src/assets/logo.png
- `Maskable PWA Icon 512x512 (padded safe-zone N mark)` --semantically_similar_to--> `In-App Logo (faceted N: black slate and walnut wood pieces)`  [INFERRED] [semantically similar]
  public/maskable-icon-512x512.png → src/assets/logo.png
- `PWA Install Icon 192x192 (split black/walnut N mark)` --semantically_similar_to--> `In-App Logo (faceted N: black slate and walnut wood pieces)`  [INFERRED] [semantically similar]
  public/pwa-192x192.png → src/assets/logo.png
- `PWA Install Icon 512x512 (split black/walnut N mark)` --semantically_similar_to--> `In-App Logo (faceted N: black slate and walnut wood pieces)`  [INFERRED] [semantically similar]
  public/pwa-512x512.png → src/assets/logo.png

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Pasos al agregar un campo nuevo a un documento** — claude_new_field_checklist, claude_firestore_rules_barrier, claude_fake_data_api, claude_data_layer [EXTRACTED 0.95]
- **Del Ítem al Ítem canónico, Lista de materiales y Lista de compras** — glossary_item, glossary_item_canonico, glossary_lista_de_materiales, glossary_lista_de_compras, glossary_grupo_de_cajones [EXTRACTED 1.00]
- **Quote pricing pipeline (catalog -> item cost -> whole sheets -> totals)** — docs_plan_catalog, docs_plan_furniture_quote_item, docs_plan_furniture_cost_calculation, docs_plan_whole_sheet_rounding, docs_plan_quote_totals [EXTRACTED 1.00]
- **Wallet accounting (movements, money flow, partner balance, reintegro, dashboard)** — docs_plan_movements_collection, docs_plan_money_flow, docs_plan_partner_balance, docs_plan_out_of_pocket_reintegro, docs_plan_wallet_dashboard [EXTRACTED 1.00]
- **Modelo de items de presupuesto** — claude_quote_items, claude_drawers_rules, claude_canonical_item [INFERRED 0.85]

## Communities (73 total, 10 thin omitted)

### Community 0 - "todayIso"
Cohesion: 0.15
Nodes (24): Busy, BusyKind, busyOn(), busyPeriods(), CLOSED, HIDDEN, monthGrid(), monthLabel() (+16 more)

### Community 1 - "GeneralExpenseFormPage.tsx"
Cohesion: 0.09
Nodes (26): @hookform/resolvers, react-hook-form, Textarea(), ClientForm(), ClientFormSchema, ClientFormValues, EMPTY, ContactForm() (+18 more)

### Community 2 - "dashboard.ts"
Cohesion: 0.18
Nodes (23): ACCEPTED, acceptedAmount(), Allocation, allocations(), collectedByProject(), CollectionRow, emptyAllocation(), futureIncome() (+15 more)

### Community 3 - "api.ts"
Cohesion: 0.07
Nodes (28): Capa de datos (api, firestoreApi, repo, hooks), AuditEntry, byCreatedDesc(), byDateDesc(), byMovementDesc(), Client, Contact, DistributionInput (+20 more)

### Community 4 - "DataApi"
Cohesion: 0.05
Nodes (12): DataApi, WriteResult, EdgeBandingDataSchema, ClientData, ProjectDataSchema, UserPrefs, TaskData, TaskDataSchema (+4 more)

### Community 5 - "vitest"
Cohesion: 0.09
Nodes (28): @testing-library/react, @testing-library/user-event, vitest, nacho, setup(), AuthProvider(), DataProvider(), addDays() (+20 more)

### Community 6 - "support.ts"
Cohesion: 0.11
Nodes (25): deleteDoc(), DEV, euros(), fields(), headers, Json, kpi(), listDocs() (+17 more)

### Community 7 - "model/wallet.ts"
Cohesion: 0.09
Nodes (22): validateShares(), PurchaseExpense, SharesSchema, full, none, valid(), GENERAL_EXPENSE_KINDS, GeneralExpenseDataSchema (+14 more)

### Community 8 - "hooks.ts"
Cohesion: 0.07
Nodes (137): lucide-react, react-router-dom, AppRoutes(), buttonVariants, Dialog(), Badge(), Card(), Loading() (+129 more)

### Community 9 - "OpeningBalancesTab.tsx"
Cohesion: 0.23
Nodes (8): centsToEuros(), eurFormatter, eurosToCents(), sumCents(), COLUMNS, EMPTY_PERSON, OpeningEditor(), personTotal()

### Community 10 - "repo.ts"
Cohesion: 0.13
Nodes (35): firebase, byName(), createFirestoreDataApi(), onError(), SettingsDoc, StoredMovementSchema, toStored(), warnUnreadable() (+27 more)

### Community 11 - "model/wallet.ts"
Cohesion: 0.05
Nodes (56): zod, HARDWARE_KIND_LABELS, HARDWARE_UNIT_LABELS, AUDIT_ACTIONS, AuditLog, AuditLogSchema, HARDWARE_KINDS, HARDWARE_UNITS (+48 more)

### Community 12 - "Firestore data model (members, settings/workshop, clients, contacts, projects, boxes, movements, generalExpenses, catalog/*, templates, quotes, auditLog)"
Cohesion: 0.08
Nodes (33): 3D furniture viewer (three + @react-three/fiber, later phase), Audit fields + auditLog + movement soft delete, Catalog (materials, edgeBanding, hardware, services) with supplier and link, Contact alerts (nextContactAt overdue / N days) + WhatsApp button, Pure domain module src/domain/ (quote, balances, split calculations) with Vitest, Excel features incorporated (15 items: pending payments, waste factor, shopping list, shared purchases, multiplier...), Goal: replace Excel 'Calculo muebles presupuesto.xlsx' for 2-3 partners, Firestore data model (members, settings/workshop, clients, contacts, projects, boxes, movements, generalExpenses, catalog/*, templates, quotes, auditLog) (+25 more)

### Community 13 - "Button"
Cohesion: 0.18
Nodes (14): Button(), ButtonProps, formatQty(), orderText(), FieldDef, fromText(), Item, SafeParse (+6 more)

### Community 14 - "package.json"
Cohesion: 0.10
Nodes (21): devDependencies, @firebase/rules-unit-testing@^6.0.0, jsdom@^31.0.0, @playwright/test@1.64.1, tailwindcss@^4.3.5, @testing-library/jest-dom@^7.0.1, @testing-library/react@^16.3.3, @testing-library/user-event@^14.6.8 (+13 more)

### Community 15 - "AuthProvider.tsx"
Cohesion: 0.06
Nodes (35): AuthContext, AuthContextValue, AuthState, storage, extrano, nacho, Probe(), useAuth() (+27 more)

### Community 16 - "quotePdf.ts"
Cohesion: 0.10
Nodes (23): catalog, rates, ItemShape, CatalogLike, QuoteTotals, DescribableItem, describeDoors(), describeDrawers() (+15 more)

### Community 17 - "formatEuros"
Cohesion: 0.20
Nodes (18): distributionError(), formatEuros(), ItemBreakdown, doorsLabel(), itemMeasures(), QuoteItemRow(), QuoteItemRowProps, Adjustment (+10 more)

### Community 18 - "dependencies"
Cohesion: 0.08
Nodes (24): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, firebase@^13.2.0, @fontsource/calistoga@^5.3.0, @fontsource-variable/inter@^5.3.0, @hookform/resolvers@^7.0.3, lucide-react@^1.70.0 (+16 more)

### Community 19 - "Reglas del dominio (no romper)"
Cohesion: 0.14
Nodes (16): Agent skills (issues, etiquetas, dominio), Arquitectura (React, Firebase, capas), Comandos npm del proyecto, Convenciones de codigo y UI, Despliegue CI a GitHub Pages, Sistema de diseno Taller (nogal, pizarra, crema), Capa de dominio pura (src/domain), FakeDataApi (debe imitar las reglas) (+8 more)

### Community 20 - "compilerOptions"
Cohesion: 0.08
Nodes (23): compilerOptions, allowImportingTsExtensions, baseUrl, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+15 more)

### Community 21 - "domain/wallet.ts"
Cohesion: 0.20
Nodes (14): noQuotes, boxBalances(), boxDelta(), DIFF_FIELDS, diffMovement(), filterMovements(), isExpense(), memberDebts() (+6 more)

### Community 22 - "model/catalog.ts"
Cohesion: 0.11
Nodes (17): ServiceRatesState, CatalogSeed, DB_MATERIALS, DEFAULT_SHEET, EXCEL_TEMPLATE_NAMES, EXCEL_TEMPLATES, excelSeed(), extra (+9 more)

### Community 23 - "furniture3d.ts"
Cohesion: 0.09
Nodes (27): @react-three/drei@10.7.9, @react-three/fiber@9.8.1, @react-three/drei, @react-three/fiber, Box3, COLORS, furnitureBoxes(), ItemGeometry (+19 more)

### Community 24 - "percent.ts"
Cohesion: 0.27
Nodes (10): DISTRIBUTION_CATEGORY, equalShares(), scaleRound(), allocateByShares(), allocateByWeights(), bpToPercent(), FULL_SHARE_BP, pctFormatter (+2 more)

### Community 25 - "FakeDataApi"
Cohesion: 0.10
Nodes (3): Movement, ProjectData, FakeDataApi

### Community 26 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+11 more)

### Community 27 - "useQuoteSession.ts"
Cohesion: 0.25
Nodes (18): Quote, fallbackAcceptedQuote(), isAcceptedStatus(), projectPatchForQuote(), afterSave(), CONFLICT_MESSAGE, discardChanges, editDraft() (+10 more)

### Community 28 - "shopping.ts"
Cohesion: 0.11
Nodes (15): catalog, rates, KIND_ORDER, MANUAL_PURCHASE_KEY, NO_SUPPLIER, pendingPurchases(), PURCHASE_CATEGORY, ShoppingCatalog (+7 more)

### Community 29 - "QuoteEditorPage.tsx"
Cohesion: 0.20
Nodes (17): applyStatus(), canTransition(), itemFromTemplate(), newLocalId(), newQuoteInput(), newVersionInput(), nextStatuses(), REOPEN_FROM (+9 more)

### Community 30 - "Furniture3D.tsx"
Cohesion: 0.12
Nodes (12): withAdmin(), setup(), seedExpenses(), seedProject(), seed(), seed(), SHARES, setup() (+4 more)

### Community 31 - "seed-emulator.mjs"
Cohesion: 0.20
Nodes (12): audit, fields(), geShares, headers, iso(), movement(), mvBase, pad() (+4 more)

### Community 32 - "Domain Docs"
Cohesion: 0.17
Nodes (10): docs/adr (Architecture Decision Records), Before exploring, read these, Domain Docs, /domain-modeling skill, File structure, Flag ADR conflicts, GLOSSARY-MAP.md (repos multi-contexto), Use the glossary's vocabulary (+2 more)

### Community 33 - ".seedClient"
Cohesion: 0.19
Nodes (9): seedCatalog(), openBlank(), openBlank(), quoteSetup(), setup(), seed(), seedWithShopping(), SHARES (+1 more)

### Community 34 - "package.json"
Cohesion: 0.14
Nodes (13): firebase-tools@^15.35.0, @types/node@^24.10.1, typescript@~5.9.3, @grpc/grpc-js, name, overrides, @firebase/firestore, private (+5 more)

### Community 35 - "theme.ts"
Cohesion: 0.22
Nodes (11): AppliedTheme, applyTheme(), isChoice(), readThemeChoice(), resolveTheme(), setThemeChoice(), THEME_CHOICES, THEME_LABELS (+3 more)

### Community 36 - "deploy.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, permissions, contents, branches, True (+3 more)

### Community 37 - "Reglas del dominio (no romper)"
Cohesion: 0.33
Nodes (8): Item canonico (canonicalItem / itemFronts), Concurrencia optimista con rev, Reglas del dominio (no romper), Reglas de cajones y puertas, Ganancia estimada del presupuesto, Items del presupuesto (mueble / tabla), Panel de la billetera (saldos y control), Movimientos de billetera (baja logica, auditLog)

### Community 38 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, coverage, dev, dev:emulators, lint, preview, test (+4 more)

### Community 39 - "MovementForm.tsx"
Cohesion: 0.18
Nodes (22): Select(), Box, Member, splitGeneralExpensePayment(), parseEuros(), BoxAmountsEditor(), MovementForm(), chooseGeneralExpense() (+14 more)

### Community 40 - "eslint.config.js"
Cohesion: 0.15
Nodes (12): eslint@^9.39.1, @eslint/js@^9.39.1, eslint-plugin-react-hooks@^7.0.1, eslint-plugin-react-refresh@^0.4.24, globals@^16.5.0, typescript-eslint@^8.48.0, eslint, @eslint/js (+4 more)

### Community 41 - "jobs"
Cohesion: 0.20
Nodes (10): if, needs, runs-on, runs-on, runs-on, timeout-minutes, jobs, build (+2 more)

### Community 42 - "deploy"
Cohesion: 0.20
Nodes (10): environment, if, needs, permissions, runs-on, name, url, deploy (+2 more)

### Community 43 - "steps"
Cohesion: 0.31
Nodes (9): steps, steps, steps, steps, id, if, name, run (+1 more)

### Community 44 - "env"
Cohesion: 0.22
Nodes (9): CI, VITE_BASE, VITE_FIREBASE_API_KEY, VITE_FIREBASE_APP_ID, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_MESSAGING_SENDER_ID, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_STORAGE_BUCKET (+1 more)

### Community 45 - "with"
Cohesion: 0.22
Nodes (9): with, cache, distribution, java-version, name, node-version, path, persist-credentials (+1 more)

### Community 46 - "Issue tracker: GitHub (gh CLI)"
Cohesion: 0.29
Nodes (7): Bloqueos con dependencias nativas de GitHub, Issue tracker: GitHub (gh CLI), PRs como superficie de triage (no), Sub-issues, Wayfinding (mapa wayfinder:map con tickets hijos), Cinco roles de triage (needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix), Triage Labels

### Community 47 - "updates"
Cohesion: 0.25
Nodes (7): interval, updates, directory, open-pull-requests-limit, package-ecosystem, schedule, version

### Community 48 - "projects.ts"
Cohesion: 0.20
Nodes (9): QuoteLike, WORKSHOP_SHARE_KEY, defaultSharesFor(), FilterableProject, filterProjects(), pctFormatter, PercentParse, STATUS_GROUPS (+1 more)

### Community 49 - "Issue tracker: GitHub"
Cohesion: 0.29
Nodes (6): Conventions, Issue tracker: GitHub, Pull requests as a triage surface, Wayfinding operations, When a skill says "fetch the relevant ticket", When a skill says "publish to the issue tracker"

### Community 50 - "Ítem canónico"
Cohesion: 0.33
Nodes (7): Grupo de cajones, Ítem, Ítem canónico, Lista de compras, Lista de materiales, Mueble, Tabla

### Community 51 - "App-NN Brand Mark (geometric N, black slate + walnut wood on cream)"
Cohesion: 0.52
Nodes (7): App-NN Brand Mark (geometric N, black slate + walnut wood on cream), Apple Touch Icon 180x180 (iOS home-screen icon, split black/walnut N mark), Maskable PWA Icon 512x512 (padded safe-zone N mark), PWA Install Icon 192x192 (split black/walnut N mark), PWA Install Icon 512x512 (split black/walnut N mark), PWA Icon 64x64 (small favicon-size N mark), In-App Logo (faceted N: black slate and walnut wood pieces)

### Community 52 - "tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 53 - "Tabla de protecciones (riesgo, protección, prueba)"
Cohesion: 0.40
Nodes (5): Sin conexión (PWA y caché local de Firestore), Content-Security-Policy como meta en el build (cspPlugin), Guardia contra marcos (frameGuard), safeHref (solo enlaces http(s) en el catálogo), Tabla de protecciones (riesgo, protección, prueba)

### Community 54 - "Colección members (id = email en minúsculas, active, role)"
Cohesion: 0.67
Nodes (4): Colección members (id = email en minúsculas, active, role), Puesta en marcha (Firebase Auth Google, members, reglas, variables de GitHub, Pages), Rol administrador (role = admin, no es socio), Modelo de acceso (Google verificado + members/{email} activo)

### Community 55 - "formatEuros"
Cohesion: 0.15
Nodes (24): react, control, Field(), MoneyInput(), RatesForm(), Drawers, DrawersSection(), Handle (+16 more)

### Community 56 - "pdf.ts"
Cohesion: 0.17
Nodes (9): jspdf@4.2.1, jspdf-autotable@5.0.9, jspdf, jspdf-autotable, downloadQuotePdf(), INK, MUTED, toDataUrl() (+1 more)

### Community 67 - "vite.config.ts"
Cohesion: 0.17
Nodes (8): @tailwindcss/vite@^4.3.5, vite@^7.3.1, vite-plugin-pwa@^2.0.0, @vitejs/plugin-react@^5.1.1, @tailwindcss/vite, vite, vite-plugin-pwa, @vitejs/plugin-react

### Community 68 - "Input"
Cohesion: 0.35
Nodes (14): Input(), parseBoxShares(), formatPercent(), bpMapToPercentInputs(), parsePercentInputs(), ProjectForm(), SharesEditor(), BoxSharesEditor() (+6 more)

### Community 69 - "generalExpenses.ts"
Cohesion: 0.20
Nodes (10): dueFixedExpenses(), FixedExpenseLike, fixedExpenseStatus(), FixedStatus, monthKey(), MovementLike, PaymentPart, suggestBoxAmounts() (+2 more)

### Community 70 - "dashboard.test.ts"
Cohesion: 0.38
Nodes (6): DashboardInput, excelCase(), mv(), Shares, WalletMovement, movements()

### Community 71 - "quoteTotal.ts"
Cohesion: 0.52
Nodes (4): distributeQuoteTotal(), subtotalForTotal(), TotalChange, withVat()

### Community 72 - "computeQuote"
Cohesion: 0.10
Nodes (28): breakdown(), catalog, rates, CanonicalDrawers, canonicalItem, drawerGroups(), drawerTotal(), effectiveItem() (+20 more)

## Knowledge Gaps
- **25 isolated node(s):** `Audit fields + auditLog + movement soft delete`, `Contact alerts (nextContactAt overdue / N days) + WhatsApp button`, `React Router HashRouter`, `Money as integer EUR cents, never floats`, `Firestore persistentLocalCache (basic offline support)` (+20 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 456 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `todayIso`, `DataApi`, `support.ts`, `model/wallet.ts`, `hooks.ts`, `OpeningBalancesTab.tsx`, `repo.ts`, `model/wallet.ts`, `package.json`, `AuthProvider.tsx`, `quotePdf.ts`, `domain/wallet.ts`, `model/catalog.ts`, `furniture3d.ts`, `percent.ts`, `useQuoteSession.ts`, `shopping.ts`, `QuoteEditorPage.tsx`, `Furniture3D.tsx`, `.seedClient`, `package.json`, `projects.ts`, `formatEuros`, `vite.config.ts`, `generalExpenses.ts`, `dashboard.test.ts`, `quoteTotal.ts`, `computeQuote`?**
  _High betweenness centrality (0.099) - this node is a cross-community bridge._
- **What connects `Audit fields + auditLog + movement soft delete`, `Contact alerts (nextContactAt overdue / N days) + WhatsApp button`, `React Router HashRouter` to the rest of the system?**
  _25 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `GeneralExpenseFormPage.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0928030303030303 - nodes in this community are weakly interconnected._
- **Why does `FakeDataApi` connect `FakeDataApi` to `.seedClient`, `api.ts`, `DataApi`, `vitest`, `MovementForm.tsx`, `model/catalog.ts`, `Furniture3D.tsx`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Should `api.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06862745098039216 - nodes in this community are weakly interconnected._
- **Why does `DataApi` connect `DataApi` to `api.ts`, `model/wallet.ts`, `hooks.ts`, `repo.ts`, `model/catalog.ts`, `FakeDataApi`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `DataApi` be split into smaller, more focused modules?**
  _Cohesion score 0.05117845117845118 - nodes in this community are weakly interconnected._