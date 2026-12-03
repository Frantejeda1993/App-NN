# Graph Report - App NN  (2026-12-03)

## Corpus Check
- 194 files · ~109,068 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 3, .example 1, .rules 1)

## Summary
- 1439 nodes · 4902 edges · 67 communities (57 shown, 10 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 85 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fb93910f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ProjectDetailPage.tsx
- Button
- dashboard.ts
- api.ts
- DataApi
- vitest
- support.ts
- core.ts
- quote.ts
- furniture3d.ts
- repo.ts
- model/wallet.ts
- Firestore data model (members, settings/workshop, clients, contacts, projects, boxes, movements, generalExpenses, catalog/*, templates, quotes, auditLog)
- AppShell.tsx
- package.json
- AuthProvider.tsx
- quotePdf.ts
- .done
- dependencies
- Reglas del dominio (no romper)
- compilerOptions
- Input
- WalletPage.tsx
- hooks.ts
- model/wallet.ts
- FakeDataApi
- compilerOptions
- useQuoteSession.ts
- shopping.ts
- domain/catalog.ts
- catalog/labels.ts
- seed-emulator.mjs
- Domain Docs
- notifyError
- main.tsx
- generalExpenses.ts
- deploy.yml
- theme.ts
- scripts
- TourProvider.tsx
- data.rules.test.ts
- jobs
- deploy
- steps
- env
- with
- Issue tracker: GitHub (gh CLI)
- updates
- drawersDoors.test.ts
- Issue tracker: GitHub
- Ítem canónico
- App-NN Brand Mark (geometric N, black slate + walnut wood on cream)
- tsconfig.json
- Tabla de protecciones (riesgo, protección, prueba)
- Colección members (id = email en minúsculas, active, role)
- shared.ts
- members.rules.test.ts
- Riesgos aceptados (validación parcial, cuota, copia offline, settings/opening)
- Conflicto de edición
- Versión (de presupuesto)
- index.html SPA entry (root div, loads /src/main.tsx)
- Desarrollo local (.env.local, emuladores con dev@taller.test)
- auditLog inmutable de movimientos
- Checklist de la consola Firebase/Google Cloud

## God Nodes (most connected - your core abstractions)
1. `FakeDataApi` - 109 edges
2. `Button()` - 71 edges
3. `formatEuros()` - 67 edges
4. `useData()` - 66 edges
5. `DataApi` - 58 edges
6. `Card()` - 57 edges
7. `vitest` - 55 edges
8. `notifyError()` - 52 edges
9. `react` - 49 edges
10. `notifyWrite()` - 49 edges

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

## Communities (67 total, 10 thin omitted)

### Community 0 - "ProjectDetailPage.tsx"
Cohesion: 0.14
Nodes (42): lucide-react, buttonVariants, Badge(), Card(), useAllMembers(), useClients(), useContacts(), useWorkshopSettings() (+34 more)

### Community 1 - "Button"
Cohesion: 0.10
Nodes (47): react, Button(), ButtonProps, Dialog(), control, Field(), Select(), MoneyInput() (+39 more)

### Community 2 - "dashboard.ts"
Cohesion: 0.05
Nodes (64): AlertableClient, contactAlerts(), lastTouch(), matchesSearch(), normalizeText(), ACCEPTED, acceptedAmount(), Allocation (+56 more)

### Community 3 - "api.ts"
Cohesion: 0.07
Nodes (26): AuditEntry, Box, byCreatedDesc(), byDateDesc(), byMovementDesc(), byName(), Client, Contact (+18 more)

### Community 4 - "DataApi"
Cohesion: 0.06
Nodes (7): DataApi, WriteResult, EdgeBandingDataSchema, HardwareDataSchema, TemplateData, BoxDataSchema, SHARES

### Community 5 - "vitest"
Cohesion: 0.08
Nodes (26): @testing-library/react@^16.3.3, @testing-library/user-event@^14.6.8, @testing-library/react, @testing-library/user-event, vitest, addDays(), daysBetween(), pad() (+18 more)

### Community 6 - "support.ts"
Cohesion: 0.14
Nodes (21): deleteDoc(), DEV, euros(), fields(), headers, Json, kpi(), listDocs() (+13 more)

### Community 7 - "core.ts"
Cohesion: 0.13
Nodes (16): isoDateSchema, nullableId, nullableIsoDate, SharesSchema, CONTACT_CHANNELS, ContactData, ContactDataSchema, MEMBER_ROLES (+8 more)

### Community 8 - "quote.ts"
Cohesion: 0.08
Nodes (33): breakdown(), catalog, rates, CanonicalDrawers, canonicalItem, drawerGroups(), drawerTotal(), effectiveItem() (+25 more)

### Community 9 - "furniture3d.ts"
Cohesion: 0.07
Nodes (33): @react-three/drei@10.7.9, @react-three/fiber@9.8.1, three@0.186.1, @react-three/drei, @react-three/fiber, three, Box3, COLORS (+25 more)

### Community 10 - "repo.ts"
Cohesion: 0.17
Nodes (29): Capa de datos (api, firestoreApi, repo, hooks), createFirestoreDataApi(), onError(), SettingsDoc, StoredMovementSchema, toStored(), warnUnreadable(), watchList() (+21 more)

### Community 11 - "model/wallet.ts"
Cohesion: 0.07
Nodes (35): zod, AUDIT_ACTIONS, AuditLog, AuditLogSchema, MaterialDataSchema, supplierFields, AuditFields, AuditFieldsSchema (+27 more)

### Community 12 - "Firestore data model (members, settings/workshop, clients, contacts, projects, boxes, movements, generalExpenses, catalog/*, templates, quotes, auditLog)"
Cohesion: 0.08
Nodes (33): 3D furniture viewer (three + @react-three/fiber, later phase), Audit fields + auditLog + movement soft delete, Catalog (materials, edgeBanding, hardware, services) with supplier and link, Contact alerts (nextContactAt overdue / N days) + WhatsApp button, Pure domain module src/domain/ (quote, balances, split calculations) with Vitest, Excel features incorporated (15 items: pending payments, waste factor, shopping list, shared purchases, multiplier...), Goal: replace Excel 'Calculo muebles presupuesto.xlsx' for 2-3 partners, Firestore data model (members, settings/workshop, clients, contacts, projects, boxes, movements, generalExpenses, catalog/*, templates, quotes, auditLog) (+25 more)

### Community 13 - "AppShell.tsx"
Cohesion: 0.27
Nodes (9): useAuth(), AppShell(), UserBadge(), Brand(), Logo(), NAV_ITEMS, NavItem, TourProvider() (+1 more)

### Community 14 - "package.json"
Cohesion: 0.05
Nodes (52): devDependencies, eslint@^9.39.1, @eslint/js@^9.39.1, eslint-plugin-react-hooks@^7.0.1, eslint-plugin-react-refresh@^0.4.24, @firebase/rules-unit-testing@^6.0.0, firebase-tools@^15.35.0, globals@^16.5.0 (+44 more)

### Community 15 - "AuthProvider.tsx"
Cohesion: 0.12
Nodes (15): nacho, setup(), AuthContext, AuthContextValue, AuthProvider(), AuthState, storage, extrano (+7 more)

### Community 16 - "quotePdf.ts"
Cohesion: 0.14
Nodes (23): ItemShape, ItemBreakdown, QuoteTotals, DescribableItem, describeDoors(), describeDrawers(), doorsLabel(), drawersLabel() (+15 more)

### Community 17 - ".done"
Cohesion: 0.12
Nodes (5): DistributionInput, ClientData, ProjectData, BoxData, GeneralExpenseData

### Community 18 - "dependencies"
Cohesion: 0.06
Nodes (30): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, @fontsource/calistoga@^5.3.0, @fontsource-variable/inter@^5.3.0, @hookform/resolvers@^7.0.3, jspdf@4.2.1, jspdf-autotable@5.0.9 (+22 more)

### Community 19 - "Reglas del dominio (no romper)"
Cohesion: 0.10
Nodes (24): Agent skills (issues, etiquetas, dominio), Arquitectura (React, Firebase, capas), Item canonico (canonicalItem / itemFronts), Comandos npm del proyecto, Concurrencia optimista con rev, Convenciones de codigo y UI, Despliegue CI a GitHub Pages, Sistema de diseno Taller (nogal, pizarra, crema) (+16 more)

### Community 20 - "compilerOptions"
Cohesion: 0.08
Nodes (23): compilerOptions, allowImportingTsExtensions, baseUrl, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+15 more)

### Community 21 - "Input"
Cohesion: 0.12
Nodes (37): @hookform/resolvers, react-hook-form, Input(), Textarea(), parseEuros(), bpMapToPercentInputs(), parsePercentInputs(), ClientForm() (+29 more)

### Community 22 - "WalletPage.tsx"
Cohesion: 0.17
Nodes (32): AppRoutes(), Loading(), useBoxes(), useGeneralExpenses(), useMembers(), useMovements(), useOpeningBalances(), workshopFund() (+24 more)

### Community 23 - "hooks.ts"
Cohesion: 0.20
Nodes (28): useData(), useLive(), none(), useClient(), useEdgeBanding(), useHardware(), useMaterials(), useMovementHistory() (+20 more)

### Community 24 - "model/wallet.ts"
Cohesion: 0.13
Nodes (17): full, none, valid(), GENERAL_EXPENSE_KINDS, MAX_PROJECT_SPLITS, MEMBER_MOVEMENT_TYPES, MOVEMENT_STATUSES, MovementBaseSchema (+9 more)

### Community 25 - "FakeDataApi"
Cohesion: 0.09
Nodes (20): Movement, withAdmin(), seedCatalog(), openBlank(), seedExpenses(), quoteSetup(), seedProject(), seed() (+12 more)

### Community 26 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+11 more)

### Community 27 - "useQuoteSession.ts"
Cohesion: 0.30
Nodes (15): Quote, afterSave(), CONFLICT_MESSAGE, discardChanges, editDraft(), followServer(), hasConflict(), openSession() (+7 more)

### Community 28 - "shopping.ts"
Cohesion: 0.13
Nodes (18): KIND_ORDER, MANUAL_PURCHASE_KEY, NO_SUPPLIER, PendingPurchase, pendingPurchases(), PURCHASE_CATEGORY, PurchaseExpense, purchaseExpenses() (+10 more)

### Community 29 - "domain/catalog.ts"
Cohesion: 0.09
Nodes (19): ServiceRatesState, CatalogSeed, DB_MATERIALS, DEFAULT_SHEET, EXCEL_TEMPLATE_NAMES, EXCEL_TEMPLATES, excelSeed(), extra (+11 more)

### Community 30 - "catalog/labels.ts"
Cohesion: 0.40
Nodes (4): HARDWARE_KIND_LABELS, HARDWARE_UNIT_LABELS, HARDWARE_KINDS, HARDWARE_UNITS

### Community 31 - "seed-emulator.mjs"
Cohesion: 0.20
Nodes (12): audit, fields(), geShares, headers, iso(), movement(), mvBase, pad() (+4 more)

### Community 32 - "Domain Docs"
Cohesion: 0.17
Nodes (10): docs/adr (Architecture Decision Records), Before exploring, read these, Domain Docs, /domain-modeling skill, File structure, Flag ADR conflicts, GLOSSARY-MAP.md (repos multi-contexto), Use the glossary's vocabulary (+2 more)

### Community 33 - "notifyError"
Cohesion: 0.20
Nodes (21): react-router-dom, DataContext, useMyEmail(), distributionError(), WORKSHOP_SHARE_KEY, Editor(), save(), FIELD_NAMES (+13 more)

### Community 34 - "main.tsx"
Cohesion: 0.19
Nodes (12): firebase@^13.2.0, firebase, createFirebaseAuthService(), isActiveMember(), memberKey(), MemberDoc, config, getFirebase() (+4 more)

### Community 35 - "generalExpenses.ts"
Cohesion: 0.23
Nodes (8): dueFixedExpenses(), FixedExpenseLike, fixedExpenseStatus(), FixedStatus, monthKey(), MovementLike, alquiler, FIXED_STATUS_LABELS

### Community 36 - "deploy.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, permissions, contents, branches, True (+3 more)

### Community 37 - "theme.ts"
Cohesion: 0.22
Nodes (12): AppliedTheme, applyTheme(), isChoice(), readThemeChoice(), resolveTheme(), setThemeChoice(), THEME_CHOICES, THEME_LABELS (+4 more)

### Community 38 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, coverage, dev, dev:emulators, lint, preview, test (+4 more)

### Community 39 - "TourProvider.tsx"
Cohesion: 0.27
Nodes (7): TOUR_STEPS, TOUR_VERSION, TourStep, TourContext, TourContextValue, isVisible(), TourOverlay()

### Community 40 - "data.rules.test.ts"
Cohesion: 0.22
Nodes (8): StoredMovement, distributionMovements(), ClientDataSchema, TemplateDataSchema, cobro, rawBatch(), rawMovement(), stamp()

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

### Community 48 - "drawersDoors.test.ts"
Cohesion: 0.29
Nodes (3): catalog, rates, ServiceRatesSchema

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

### Community 55 - "shared.ts"
Cohesion: 0.14
Nodes (25): applyStatus(), canTransition(), fallbackAcceptedQuote(), isAcceptedStatus(), itemFromTemplate(), newLocalId(), newQuoteInput(), newVersionInput() (+17 more)

### Community 56 - "members.rules.test.ts"
Cohesion: 0.40
Nodes (4): extrano, inactivo, sinVerificar, socio

## Knowledge Gaps
- **25 isolated node(s):** `Audit fields + auditLog + movement soft delete`, `Contact alerts (nextContactAt overdue / N days) + WhatsApp button`, `React Router HashRouter`, `Money as integer EUR cents, never floats`, `Firestore persistentLocalCache (basic offline support)` (+20 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 434 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `Button`, `dashboard.ts`, `DataApi`, `core.ts`, `quote.ts`, `furniture3d.ts`, `package.json`, `AuthProvider.tsx`, `model/wallet.ts`, `useQuoteSession.ts`, `shopping.ts`, `domain/catalog.ts`, `main.tsx`, `generalExpenses.ts`, `TourProvider.tsx`, `data.rules.test.ts`, `drawersDoors.test.ts`, `shared.ts`, `members.rules.test.ts`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **What connects `Audit fields + auditLog + movement soft delete`, `Contact alerts (nextContactAt overdue / N days) + WhatsApp button`, `React Router HashRouter` to the rest of the system?**
  _25 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `ProjectDetailPage.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13737373737373737 - nodes in this community are weakly interconnected._
- **Why does `FakeDataApi` connect `FakeDataApi` to `api.ts`, `DataApi`, `vitest`, `TourProvider.tsx`, `AuthProvider.tsx`, `.done`, `domain/catalog.ts`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `Button` be split into smaller, more focused modules?**
  _Cohesion score 0.09941829719725014 - nodes in this community are weakly interconnected._
- **Why does `DataApi` connect `DataApi` to `notifyError`, `api.ts`, `vitest`, `repo.ts`, `.done`, `shared.ts`, `FakeDataApi`, `shopping.ts`, `domain/catalog.ts`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `dashboard.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05284810126582278 - nodes in this community are weakly interconnected._