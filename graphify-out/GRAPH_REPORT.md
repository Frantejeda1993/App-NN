# Graph Report - App NN  (2026-12-06)

## Corpus Check
- 207 files · ~119,794 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 3, .example 1, .rules 1)

## Summary
- 1516 nodes · 5361 edges · 68 communities (58 shown, 10 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 91 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3fa1cb24`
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
- hooks.ts
- Card
- useData
- repo.ts
- model/wallet.ts
- Firestore data model (members, settings/workshop, clients, contacts, projects, boxes, movements, generalExpenses, catalog/*, templates, quotes, auditLog)
- Button
- package.json
- AuthProvider.tsx
- quotePdf.ts
- QuoteEditorPage.tsx
- dependencies
- Reglas del dominio (no romper)
- compilerOptions
- model/wallet.ts
- model/catalog.ts
- furniture3d.ts
- main.tsx
- FakeDataApi
- compilerOptions
- useQuoteSession.ts
- shopping.ts
- CatalogPage.tsx
- Furniture3D.tsx
- seed-emulator.mjs
- Domain Docs
- .seedClient
- package.json
- theme.ts
- deploy.yml
- AppShell.tsx
- scripts
- formatEuros
- eslint.config.js
- jobs
- deploy
- steps
- env
- with
- Issue tracker: GitHub (gh CLI)
- updates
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
- computeQuote

## God Nodes (most connected - your core abstractions)
1. `FakeDataApi` - 118 edges
2. `Button()` - 82 edges
3. `useData()` - 71 edges
4. `formatEuros()` - 71 edges
5. `DataApi` - 63 edges
6. `Card()` - 61 edges
7. `vitest` - 58 edges
8. `Input()` - 56 edges
9. `notifyError()` - 56 edges
10. `cn()` - 55 edges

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

## Communities (68 total, 10 thin omitted)

### Community 0 - "todayIso"
Cohesion: 0.07
Nodes (69): Badge(), useAllMembers(), useClients(), useContacts(), useProjects(), useTasks(), Busy, BusyKind (+61 more)

### Community 1 - "GeneralExpenseFormPage.tsx"
Cohesion: 0.12
Nodes (40): @hookform/resolvers, react-hook-form, react-router-dom, Input(), Textarea(), useBoxes(), useMembers(), useWorkshopSettings() (+32 more)

### Community 2 - "dashboard.ts"
Cohesion: 0.05
Nodes (67): ACCEPTED, acceptedAmount(), Allocation, allocations(), collectedByProject(), CollectionRow, DashboardInput, emptyAllocation() (+59 more)

### Community 3 - "api.ts"
Cohesion: 0.06
Nodes (32): Capa de datos (api, firestoreApi, repo, hooks), AuditEntry, Box, byCreatedDesc(), byDateDesc(), byMovementDesc(), Client, Contact (+24 more)

### Community 4 - "DataApi"
Cohesion: 0.05
Nodes (12): DataApi, WriteResult, EdgeBandingDataSchema, HardwareDataSchema, ClientDataSchema, UserPrefs, TemplateDataSchema, TaskData (+4 more)

### Community 5 - "vitest"
Cohesion: 0.09
Nodes (22): @testing-library/react, @testing-library/user-event, vitest, addDays(), acceptAndOpenCalendar(), today, today, SHARES (+14 more)

### Community 6 - "support.ts"
Cohesion: 0.11
Nodes (25): deleteDoc(), DEV, euros(), fields(), headers, Json, kpi(), listDocs() (+17 more)

### Community 7 - "hooks.ts"
Cohesion: 0.10
Nodes (34): SettingsState, useLive(), none(), useClient(), useEdgeBanding(), useHardware(), useMaterials(), useMovementHistory() (+26 more)

### Community 8 - "Card"
Cohesion: 0.18
Nodes (30): buttonVariants, Card(), Loading(), useGeneralExpenses(), useMovements(), useOpeningBalances(), FixedExpensesDue(), WORKSHOP_LABEL (+22 more)

### Community 9 - "useData"
Cohesion: 0.19
Nodes (29): useData(), useMyEmail(), CatalogPage(), RATE_FIELDS, RatesForm(), RatesTab(), supplierFields, Tab (+21 more)

### Community 10 - "repo.ts"
Cohesion: 0.13
Nodes (35): firebase, byName(), createFirestoreDataApi(), onError(), SettingsDoc, StoredMovementSchema, toStored(), warnUnreadable() (+27 more)

### Community 11 - "model/wallet.ts"
Cohesion: 0.06
Nodes (47): zod, AUDIT_ACTIONS, AuditLog, AuditLogSchema, AuditFields, AuditFieldsSchema, bpSchema, centsSchema (+39 more)

### Community 12 - "Firestore data model (members, settings/workshop, clients, contacts, projects, boxes, movements, generalExpenses, catalog/*, templates, quotes, auditLog)"
Cohesion: 0.08
Nodes (33): 3D furniture viewer (three + @react-three/fiber, later phase), Audit fields + auditLog + movement soft delete, Catalog (materials, edgeBanding, hardware, services) with supplier and link, Contact alerts (nextContactAt overdue / N days) + WhatsApp button, Pure domain module src/domain/ (quote, balances, split calculations) with Vitest, Excel features incorporated (15 items: pending payments, waste factor, shopping list, shared purchases, multiplier...), Goal: replace Excel 'Calculo muebles presupuesto.xlsx' for 2-3 partners, Firestore data model (members, settings/workshop, clients, contacts, projects, boxes, movements, generalExpenses, catalog/*, templates, quotes, auditLog) (+25 more)

### Community 13 - "Button"
Cohesion: 0.17
Nodes (22): lucide-react, react, Button(), ButtonProps, Dialog(), DataContext, itemFronts(), FIELD_NAMES (+14 more)

### Community 14 - "package.json"
Cohesion: 0.10
Nodes (21): devDependencies, @firebase/rules-unit-testing@^6.0.0, jsdom@^31.0.0, @playwright/test@1.64.1, tailwindcss@^4.3.5, @testing-library/jest-dom@^7.0.1, @testing-library/react@^16.3.3, @testing-library/user-event@^14.6.8 (+13 more)

### Community 15 - "AuthProvider.tsx"
Cohesion: 0.12
Nodes (16): AppRoutes(), nacho, setup(), AuthContext, AuthContextValue, AuthProvider(), AuthState, storage (+8 more)

### Community 16 - "quotePdf.ts"
Cohesion: 0.20
Nodes (17): ItemBreakdown, DescribableItem, describeDoors(), describeDrawers(), doorsLabel(), drawersLabel(), eur(), GROUP_HANDLE_TEXT (+9 more)

### Community 17 - "QuoteEditorPage.tsx"
Cohesion: 0.13
Nodes (28): QuoteTotals, applyStatus(), canTransition(), isAcceptedStatus(), itemFromTemplate(), newLocalId(), newQuoteInput(), newVersionInput() (+20 more)

### Community 18 - "dependencies"
Cohesion: 0.08
Nodes (26): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, firebase@^13.2.0, @fontsource/calistoga@^5.3.0, @fontsource-variable/inter@^5.3.0, @hookform/resolvers@^7.0.3, lucide-react@^1.70.0 (+18 more)

### Community 19 - "Reglas del dominio (no romper)"
Cohesion: 0.10
Nodes (24): Agent skills (issues, etiquetas, dominio), Arquitectura (React, Firebase, capas), Item canonico (canonicalItem / itemFronts), Comandos npm del proyecto, Concurrencia optimista con rev, Convenciones de codigo y UI, Despliegue CI a GitHub Pages, Sistema de diseno Taller (nogal, pizarra, crema) (+16 more)

### Community 20 - "compilerOptions"
Cohesion: 0.08
Nodes (23): compilerOptions, allowImportingTsExtensions, baseUrl, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+15 more)

### Community 21 - "model/wallet.ts"
Cohesion: 0.10
Nodes (19): positiveCentsSchema, full, none, valid(), GENERAL_EXPENSE_KINDS, GeneralExpenseDataSchema, MAX_PAY_BOXES, MAX_PROJECT_SPLITS (+11 more)

### Community 22 - "model/catalog.ts"
Cohesion: 0.11
Nodes (14): ServiceRatesState, CatalogSeed, HARDWARE_KIND_LABELS, HARDWARE_UNIT_LABELS, EdgeBandingData, HARDWARE_KINDS, HARDWARE_UNITS, HardwareData (+6 more)

### Community 23 - "furniture3d.ts"
Cohesion: 0.11
Nodes (23): COLORS, furnitureBoxes(), ItemGeometry, LaidOutItem, layoutItems(), m(), materialColor(), NameOf (+15 more)

### Community 24 - "main.tsx"
Cohesion: 0.22
Nodes (10): createFirebaseAuthService(), isActiveMember(), memberKey(), MemberDoc, config, getFirebase(), missingFirebaseEnv, useEmulators (+2 more)

### Community 25 - "FakeDataApi"
Cohesion: 0.09
Nodes (6): Movement, seedExpenses(), newUser(), seed(), seed(), FakeDataApi

### Community 26 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+11 more)

### Community 27 - "useQuoteSession.ts"
Cohesion: 0.28
Nodes (16): Quote, fallbackAcceptedQuote(), afterSave(), CONFLICT_MESSAGE, discardChanges, editDraft(), followServer(), hasConflict() (+8 more)

### Community 28 - "shopping.ts"
Cohesion: 0.10
Nodes (17): catalog, rates, formatQty(), KIND_ORDER, MANUAL_PURCHASE_KEY, NO_SUPPLIER, orderText(), PURCHASE_CATEGORY (+9 more)

### Community 29 - "CatalogPage.tsx"
Cohesion: 0.15
Nodes (15): DB_MATERIALS, DEFAULT_SHEET, EXCEL_TEMPLATE_NAMES, EXCEL_TEMPLATES, excelSeed(), excelTemplates(), extra, notFavorite (+7 more)

### Community 30 - "Furniture3D.tsx"
Cohesion: 0.21
Nodes (11): three@0.186.1, three, Box3, sceneBounds(), Controls, FitCamera(), Furniture3D(), Piece() (+3 more)

### Community 31 - "seed-emulator.mjs"
Cohesion: 0.20
Nodes (12): audit, fields(), geShares, headers, iso(), movement(), mvBase, pad() (+4 more)

### Community 32 - "Domain Docs"
Cohesion: 0.17
Nodes (10): docs/adr (Architecture Decision Records), Before exploring, read these, Domain Docs, /domain-modeling skill, File structure, Flag ADR conflicts, GLOSSARY-MAP.md (repos multi-contexto), Use the glossary's vocabulary (+2 more)

### Community 33 - ".seedClient"
Cohesion: 0.11
Nodes (17): withAdmin(), setup(), seedCatalog(), openBlank(), quoteSetup(), seedProject(), seed(), seed() (+9 more)

### Community 34 - "package.json"
Cohesion: 0.14
Nodes (13): firebase-tools@^15.35.0, @types/node@^24.10.1, @types/react-dom@^19.2.3, @grpc/grpc-js, name, overrides, @firebase/firestore, private (+5 more)

### Community 35 - "theme.ts"
Cohesion: 0.22
Nodes (12): AppliedTheme, applyTheme(), isChoice(), readThemeChoice(), resolveTheme(), setThemeChoice(), THEME_CHOICES, THEME_LABELS (+4 more)

### Community 36 - "deploy.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, permissions, contents, branches, True (+3 more)

### Community 37 - "AppShell.tsx"
Cohesion: 0.23
Nodes (8): AppShell(), UserBadge(), Brand(), Logo(), NAV_ITEMS, NavItem, TourProvider(), LoginPage()

### Community 38 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, coverage, dev, dev:emulators, lint, preview, test (+4 more)

### Community 39 - "formatEuros"
Cohesion: 0.16
Nodes (23): MoneyInput(), splitGeneralExpensePayment(), eurFormatter, formatEuros(), parseEuros(), displaySign(), ProjectFormSchema, Amount() (+15 more)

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
Cohesion: 0.14
Nodes (25): control, Field(), Select(), FieldDef, fromText(), Item, SafeParse, SimpleCatalogTab() (+17 more)

### Community 56 - "pdf.ts"
Cohesion: 0.18
Nodes (9): jspdf@4.2.1, jspdf-autotable@5.0.9, jspdf, jspdf-autotable, downloadQuotePdf(), INK, MUTED, toDataUrl() (+1 more)

### Community 67 - "vite.config.ts"
Cohesion: 0.17
Nodes (8): @tailwindcss/vite@^4.3.5, vite@^7.3.1, vite-plugin-pwa@^2.0.0, @vitejs/plugin-react@^5.1.1, @tailwindcss/vite, vite, vite-plugin-pwa, @vitejs/plugin-react

### Community 72 - "computeQuote"
Cohesion: 0.08
Nodes (24): breakdown(), catalog, rates, catalog, rates, CanonicalDrawers, drawerGroups(), drawerTotal() (+16 more)

## Knowledge Gaps
- **25 isolated node(s):** `Audit fields + auditLog + movement soft delete`, `Contact alerts (nextContactAt overdue / N days) + WhatsApp button`, `React Router HashRouter`, `Money as integer EUR cents, never floats`, `Firestore persistentLocalCache (basic offline support)` (+20 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 450 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `todayIso`, `dashboard.ts`, `DataApi`, `support.ts`, `repo.ts`, `model/wallet.ts`, `package.json`, `AuthProvider.tsx`, `QuoteEditorPage.tsx`, `model/wallet.ts`, `furniture3d.ts`, `main.tsx`, `useQuoteSession.ts`, `shopping.ts`, `CatalogPage.tsx`, `.seedClient`, `package.json`, `formatEuros`, `vite.config.ts`, `computeQuote`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **What connects `Audit fields + auditLog + movement soft delete`, `Contact alerts (nextContactAt overdue / N days) + WhatsApp button`, `React Router HashRouter` to the rest of the system?**
  _25 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `todayIso` be split into smaller, more focused modules?**
  _Cohesion score 0.06875699888017917 - nodes in this community are weakly interconnected._
- **Why does `FakeDataApi` connect `FakeDataApi` to `.seedClient`, `api.ts`, `DataApi`, `vitest`, `AuthProvider.tsx`, `model/catalog.ts`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `GeneralExpenseFormPage.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11989795918367346 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Button` to `todayIso`, `GeneralExpenseFormPage.tsx`, `package.json`, `dashboard.ts`, `theme.ts`, `AppShell.tsx`, `formatEuros`, `hooks.ts`, `useData`, `Card`, `AuthProvider.tsx`, `QuoteEditorPage.tsx`, `dependencies`, `formatEuros`, `main.tsx`, `useQuoteSession.ts`, `Furniture3D.tsx`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Should `dashboard.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05479059093516925 - nodes in this community are weakly interconnected._