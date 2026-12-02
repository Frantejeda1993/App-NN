# Graph Report - App NN  (2026-12-03)

## Corpus Check
- 19 files · ~102,267 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1442 nodes · 4467 edges · 67 communities (55 shown, 12 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 81 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- hooks.ts
- Button()
- dashboard.ts
- FakeDataApi
- DataApi
- vitest
- support.ts
- api.ts
- quote.ts
- furniture3d.ts
- repo.ts
- quotes.ts
- Firestore data model (members, settings/workshop, clients, contacts, projects, boxes, movements, generalExpenses, catalog/*, templates, quotes, auditLog)
- main.tsx
- package.json
- AuthProvider.tsx
- quotePdf.ts
- firestoreApi.ts
- dependencies
- Reglas del dominio (no romper)
- compilerOptions
- index.ts
- core.ts
- QuoteEditorPage.tsx
- model/wallet.ts
- home.test.tsx
- compilerOptions
- useQuoteSession.ts
- shopping.ts
- domain/catalog.ts
- CatalogPage.tsx
- seed-emulator.mjs
- Domain Docs
- eslint.config.js
- pdf.ts
- generalExpenses.ts
- deploy.yml
- vite.config.ts
- scripts
- model/catalog.ts
- improvements.test.tsx
- jobs
- deploy
- steps
- env
- with
- Issue tracker: GitHub (gh CLI)
- updates
- Box
- Issue tracker: GitHub
- Ítem canónico
- App-NN Brand Mark (geometric N, black slate + walnut wood on cream)
- tsconfig.json
- Tabla de protecciones (riesgo, protección, prueba)
- Colección members (id = email en minúsculas, active, role)
- fakeApi.test.ts
- overrides
- Riesgos aceptados (validación parcial, cuota, copia offline, settings/opening)
- README Taller NN
- Conflicto de edición
- Versión (de presupuesto)
- index.html SPA entry (root div, loads /src/main.tsx)
- Desarrollo local (.env.local, emuladores con dev@taller.test)
- auditLog inmutable de movimientos
- Checklist de la consola Firebase/Google Cloud

## God Nodes (most connected - your core abstractions)
1. `FakeDataApi` - 104 edges
2. `Button()` - 58 edges
3. `formatEuros()` - 58 edges
4. `useData()` - 56 edges
5. `DataApi` - 56 edges
6. `vitest` - 54 edges
7. `Card()` - 48 edges
8. `react` - 46 edges
9. `cn()` - 44 edges
10. `Input()` - 41 edges

## Surprising Connections (you probably didn't know these)
- `Apple Touch Icon 180x180 (iOS home-screen icon, split black/walnut N mark)` --semantically_similar_to--> `In-App Logo (faceted N: black slate and walnut wood pieces)`  [INFERRED] [semantically similar]
  public/apple-touch-icon-180x180.png → src/assets/logo.png
- `Maskable PWA Icon 512x512 (padded safe-zone N mark)` --semantically_similar_to--> `In-App Logo (faceted N: black slate and walnut wood pieces)`  [INFERRED] [semantically similar]
  public/maskable-icon-512x512.png → src/assets/logo.png
- `PWA Install Icon 192x192 (split black/walnut N mark)` --semantically_similar_to--> `In-App Logo (faceted N: black slate and walnut wood pieces)`  [INFERRED] [semantically similar]
  public/pwa-192x192.png → src/assets/logo.png
- `PWA Install Icon 512x512 (split black/walnut N mark)` --semantically_similar_to--> `In-App Logo (faceted N: black slate and walnut wood pieces)`  [INFERRED] [semantically similar]
  public/pwa-512x512.png → src/assets/logo.png
- `PWA Icon 64x64 (small favicon-size N mark)` --semantically_similar_to--> `In-App Logo (faceted N: black slate and walnut wood pieces)`  [INFERRED] [semantically similar]
  public/pwa-64x64.png → src/assets/logo.png

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Pasos al agregar un campo nuevo a un documento** — claude_new_field_checklist, claude_firestore_rules_barrier, claude_fake_data_api, claude_data_layer [EXTRACTED 0.95]
- **Del Ítem al Ítem canónico, Lista de materiales y Lista de compras** — glossary_item, glossary_item_canonico, glossary_lista_de_materiales, glossary_lista_de_compras, glossary_grupo_de_cajones [EXTRACTED 1.00]
- **Quote pricing pipeline (catalog -> item cost -> whole sheets -> totals)** — docs_plan_catalog, docs_plan_furniture_quote_item, docs_plan_furniture_cost_calculation, docs_plan_whole_sheet_rounding, docs_plan_quote_totals [EXTRACTED 1.00]
- **Wallet accounting (movements, money flow, partner balance, reintegro, dashboard)** — docs_plan_movements_collection, docs_plan_money_flow, docs_plan_partner_balance, docs_plan_out_of_pocket_reintegro, docs_plan_wallet_dashboard [EXTRACTED 1.00]
- **Modelo de items de presupuesto** — claude_quote_items, claude_drawers_rules, claude_canonical_item [INFERRED 0.85]

## Communities (67 total, 12 thin omitted)

### Community 0 - "hooks.ts"
Cohesion: 0.06
Nodes (132): lucide-react, react-router-dom, sonner, AppRoutes(), useAuth(), AppShell(), UserBadge(), Brand() (+124 more)

### Community 1 - "Button()"
Cohesion: 0.06
Nodes (83): @hookform/resolvers, react, react-hook-form, zod, Button(), ButtonProps, control, Field() (+75 more)

### Community 2 - "dashboard.ts"
Cohesion: 0.06
Nodes (61): ACCEPTED, acceptedAmount(), Allocation, allocations(), collectedByProject(), CollectionRow, DashboardInput, emptyAllocation() (+53 more)

### Community 3 - "FakeDataApi"
Cohesion: 0.09
Nodes (3): Movement, newUser(), FakeDataApi

### Community 5 - "vitest"
Cohesion: 0.10
Nodes (18): @testing-library/react, @testing-library/user-event, vitest, addDays(), today, SHARES, today, SHARES (+10 more)

### Community 6 - "support.ts"
Cohesion: 0.11
Nodes (25): deleteDoc(), DEV, euros(), fields(), headers, Json, kpi(), listDocs() (+17 more)

### Community 7 - "api.ts"
Cohesion: 0.09
Nodes (14): AuditEntry, byCreatedDesc(), byDateDesc(), byMovementDesc(), Contact, DistributionInput, EdgeBanding, Hardware (+6 more)

### Community 8 - "quote.ts"
Cohesion: 0.11
Nodes (26): breakdown(), catalog, rates, CanonicalDrawers, canonicalItem, drawerGroups(), drawerTotal(), effectiveItem() (+18 more)

### Community 9 - "furniture3d.ts"
Cohesion: 0.09
Nodes (22): Box3, COLORS, furnitureBoxes(), ItemGeometry, LaidOutItem, layoutItems(), m(), materialColor() (+14 more)

### Community 10 - "repo.ts"
Cohesion: 0.11
Nodes (30): Concurrencia optimista con rev, Capa de datos (api, firestoreApi, repo, hooks), firebase, addContact(), addMovementVersion(), auditOnCreate(), auditOnUpdate(), AuditStamp (+22 more)

### Community 11 - "quotes.ts"
Cohesion: 0.07
Nodes (30): AUDIT_ACTIONS, AuditLog, AuditLogSchema, AuditFields, AuditFieldsSchema, bpSchema, centsSchema, emailKeySchema (+22 more)

### Community 12 - "Firestore data model (members, settings/workshop, clients, contacts, projects, boxes, movements, generalExpenses, catalog/*, templates, quotes, auditLog)"
Cohesion: 0.08
Nodes (33): 3D furniture viewer (three + @react-three/fiber, later phase), Audit fields + auditLog + movement soft delete, Catalog (materials, edgeBanding, hardware, services) with supplier and link, Contact alerts (nextContactAt overdue / N days) + WhatsApp button, Pure domain module src/domain/ (quote, balances, split calculations) with Vitest, Excel features incorporated (15 items: pending payments, waste factor, shopping list, shared purchases, multiplier...), Goal: replace Excel 'Calculo muebles presupuesto.xlsx' for 2-3 partners, Firestore data model (members, settings/workshop, clients, contacts, projects, boxes, movements, generalExpenses, catalog/*, templates, quotes, auditLog) (+25 more)

### Community 13 - "main.tsx"
Cohesion: 0.10
Nodes (20): react-dom@^19.2.0, react-dom, createFirebaseAuthService(), isActiveMember(), memberKey(), MemberDoc, TOUR_STEPS, TOUR_VERSION (+12 more)

### Community 14 - "package.json"
Cohesion: 0.08
Nodes (31): devDependencies, @firebase/rules-unit-testing@^6.0.0, firebase-tools@^15.35.0, jsdom@^31.0.0, @playwright/test@1.64.1, tailwindcss@^4.3.5, @testing-library/jest-dom@^7.0.1, @testing-library/react@^16.3.3 (+23 more)

### Community 15 - "AuthProvider.tsx"
Cohesion: 0.12
Nodes (14): nacho, setup(), AuthContext, AuthContextValue, AuthProvider(), AuthState, storage, extrano (+6 more)

### Community 16 - "quotePdf.ts"
Cohesion: 0.13
Nodes (23): ItemBreakdown, QuoteTotals, DescribableItem, describeDoors(), describeDrawers(), doorsLabel(), drawersLabel(), eur() (+15 more)

### Community 17 - "firestoreApi.ts"
Cohesion: 0.09
Nodes (10): createFirestoreDataApi(), onError(), SettingsDoc, StoredMovementSchema, toStored(), warnUnreadable(), watchList(), DISTRIBUTION_CATEGORY (+2 more)

### Community 18 - "dependencies"
Cohesion: 0.08
Nodes (25): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, firebase@^13.2.0, @fontsource/calistoga@^5.3.0, @fontsource-variable/inter@^5.3.0, @hookform/resolvers@^7.0.3, lucide-react@^1.70.0 (+17 more)

### Community 19 - "Reglas del dominio (no romper)"
Cohesion: 0.12
Nodes (21): Agent skills (issues, etiquetas, dominio), Arquitectura (React, Firebase, capas), Item canonico (canonicalItem / itemFronts), Comandos npm del proyecto, Convenciones de codigo y UI, Despliegue CI a GitHub Pages, Sistema de diseno Taller (nogal, pizarra, crema), Capa de dominio pura (src/domain) (+13 more)

### Community 20 - "compilerOptions"
Cohesion: 0.08
Nodes (23): compilerOptions, allowImportingTsExtensions, baseUrl, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+15 more)

### Community 21 - "index.ts"
Cohesion: 0.10
Nodes (13): SettingsState, catalog, rates, EMPTY_CATALOG, Harness(), CatalogRefs, FurnitureDraft, GROUP_STATUSES (+5 more)

### Community 22 - "core.ts"
Cohesion: 0.10
Nodes (21): nullableIsoDate, SharesSchema, urlSchema, ClientData, ClientDataSchema, CONTACT_CHANNELS, ContactData, ContactDataSchema (+13 more)

### Community 23 - "QuoteEditorPage.tsx"
Cohesion: 0.17
Nodes (14): Dialog(), itemFronts(), Furniture3D, Furniture3DView(), Geometry, hasWebGL(), ItemEdit, withEditedItem() (+6 more)

### Community 24 - "model/wallet.ts"
Cohesion: 0.11
Nodes (20): full, none, valid(), BoxData, BoxDataSchema, GENERAL_EXPENSE_KINDS, GeneralExpenseData, MAX_PROJECT_SPLITS (+12 more)

### Community 25 - "home.test.tsx"
Cohesion: 0.16
Nodes (12): withAdmin(), seedExpenses(), SHARES, today, seedProject(), seed(), seed(), seed() (+4 more)

### Community 26 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+11 more)

### Community 27 - "useQuoteSession.ts"
Cohesion: 0.30
Nodes (14): Quote, afterSave(), CONFLICT_MESSAGE, discardChanges, editDraft(), followServer(), hasConflict(), openSession() (+6 more)

### Community 28 - "shopping.ts"
Cohesion: 0.17
Nodes (14): formatQty(), KIND_ORDER, NO_SUPPLIER, orderText(), ShoppingCatalog, ShoppingGroup, ShoppingLine, ShoppingList (+6 more)

### Community 29 - "domain/catalog.ts"
Cohesion: 0.16
Nodes (16): DB_MATERIALS, DEFAULT_SHEET, EXCEL_TEMPLATES, excelSeed(), excelTemplates(), extra, notFavorite, parseSheetSize() (+8 more)

### Community 30 - "CatalogPage.tsx"
Cohesion: 0.15
Nodes (13): EXCEL_TEMPLATE_NAMES, CatalogPage(), RATE_FIELDS, RatesForm(), RatesTab(), supplierFields, Tab, TABS (+5 more)

### Community 31 - "seed-emulator.mjs"
Cohesion: 0.20
Nodes (12): audit, fields(), geShares, headers, iso(), movement(), mvBase, pad() (+4 more)

### Community 32 - "Domain Docs"
Cohesion: 0.17
Nodes (10): docs/adr (Architecture Decision Records), Before exploring, read these, Domain Docs, /domain-modeling skill, File structure, Flag ADR conflicts, GLOSSARY-MAP.md (repos multi-contexto), Use the glossary's vocabulary (+2 more)

### Community 33 - "eslint.config.js"
Cohesion: 0.15
Nodes (12): eslint@^9.39.1, @eslint/js@^9.39.1, eslint-plugin-react-hooks@^7.0.1, eslint-plugin-react-refresh@^0.4.24, globals@^16.5.0, typescript-eslint@^8.48.0, eslint, @eslint/js (+4 more)

### Community 34 - "pdf.ts"
Cohesion: 0.17
Nodes (9): jspdf@4.2.1, jspdf-autotable@5.0.9, jspdf, jspdf-autotable, downloadQuotePdf(), INK, MUTED, toDataUrl() (+1 more)

### Community 35 - "generalExpenses.ts"
Cohesion: 0.23
Nodes (8): dueFixedExpenses(), FixedExpenseLike, fixedExpenseStatus(), FixedStatus, monthKey(), MovementLike, alquiler, FIXED_STATUS_LABELS

### Community 36 - "deploy.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, permissions, contents, branches, True (+3 more)

### Community 37 - "vite.config.ts"
Cohesion: 0.17
Nodes (8): @tailwindcss/vite@^4.3.5, vite@^7.3.1, vite-plugin-pwa@^2.0.0, @vitejs/plugin-react@^5.1.1, @tailwindcss/vite, vite, vite-plugin-pwa, @vitejs/plugin-react

### Community 38 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, coverage, dev, dev:emulators, lint, preview, test (+4 more)

### Community 39 - "model/catalog.ts"
Cohesion: 0.24
Nodes (10): CatalogSeed, EdgeBandingData, HardwareData, MaterialData, ServiceRates, ServiceRatesSchema, supplierFields, nameSchema (+2 more)

### Community 40 - "improvements.test.tsx"
Cohesion: 0.25
Nodes (6): seedCatalog(), openBlank(), openBlank(), quoteSetup(), setup(), setup()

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

### Community 48 - "Box"
Cohesion: 0.29
Nodes (5): Box, byName(), Client, GeneralExpense, MovementFormProps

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

### Community 56 - "overrides"
Cohesion: 0.67
Nodes (3): @grpc/grpc-js, overrides, @firebase/firestore

## Knowledge Gaps
- **27 isolated node(s):** `Audit fields + auditLog + movement soft delete`, `Contact alerts (nextContactAt overdue / N days) + WhatsApp button`, `React Router HashRouter`, `Money as integer EUR cents, never floats`, `Firestore persistentLocalCache (basic offline support)` (+22 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 488 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `hooks.ts`, `Button()`, `dashboard.ts`, `support.ts`, `quote.ts`, `furniture3d.ts`, `repo.ts`, `main.tsx`, `package.json`, `AuthProvider.tsx`, `quotePdf.ts`, `index.ts`, `core.ts`, `model/wallet.ts`, `home.test.tsx`, `useQuoteSession.ts`, `shopping.ts`, `domain/catalog.ts`, `generalExpenses.ts`, `vite.config.ts`, `improvements.test.tsx`, `fakeApi.test.ts`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **What connects `Audit fields + auditLog + movement soft delete`, `Contact alerts (nextContactAt overdue / N days) + WhatsApp button`, `React Router HashRouter` to the rest of the system?**
  _27 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `hooks.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.057107386716325266 - nodes in this community are weakly interconnected._
- **Why does `DataApi` connect `DataApi` to `hooks.ts`, `FakeDataApi`, `api.ts`, `firestoreApi.ts`, `index.ts`, `fakeApi.test.ts`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `Button()` be split into smaller, more focused modules?**
  _Cohesion score 0.06224651736907071 - nodes in this community are weakly interconnected._
- **Why does `FakeDataApi` connect `FakeDataApi` to `Button()`, `DataApi`, `vitest`, `api.ts`, `improvements.test.tsx`, `AuthProvider.tsx`, `Box`, `fakeApi.test.ts`, `home.test.tsx`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `dashboard.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.061052631578947365 - nodes in this community are weakly interconnected._