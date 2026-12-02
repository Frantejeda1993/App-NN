# Graph Report - App NN  (2026-12-02)

## Corpus Check
- 11 files · ~99,050 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1389 nodes · 4544 edges · 63 communities (55 shown, 8 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 96 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- hooks.ts
- model/wallet.ts
- dashboard.ts
- api.ts
- DataApi
- quote.ts
- package.json
- QuoteEditorPage.tsx
- support.ts
- firestoreApi.ts
- FakeDataApi
- furniture3d.ts
- Firestore data model (members, settings/workshop, clients, contacts, projects, boxes, movements, generalExpenses, catalog/*, templates, quotes, auditLog)
- vitest
- renderApp.tsx
- index.ts
- shopping.ts
- renderApp()
- compilerOptions
- dependencies
- quotePdf.ts
- wallet.test.tsx
- compilerOptions
- main.tsx
- FurnitureItemEditor.tsx
- money.ts
- TourProvider.tsx
- seed-emulator.mjs
- AppShell.tsx
- pdf.ts
- generalExpenses.ts
- Domain Docs
- deploy.yml
- vite.config.ts
- scripts
- Taller NN — guía para Claude (CLAUDE.md)
- MovementForm.tsx
- src/data: DataApi, firestoreApi, repo, hooks
- jobs
- deploy
- CanonicalItem
- firestore.rules: única barrera de seguridad real
- Issue tracker: GitHub (gh CLI)
- steps
- env
- with
- Issue tracker: GitHub
- updates
- Convenciones (voseo rioplatense, inmutabilidad, archivos < 800 líneas)
- Ítem canónico
- App-NN Brand Mark (geometric N, black slate + walnut wood on cream)
- tsconfig.json
- Sistema de diseño «Taller» (nogal, pizarra, crema)
- Tabla de protecciones (riesgo, protección, prueba)
- overrides
- Riesgos aceptados (validación parcial, cuota, copia offline, settings/opening)
- Conflicto de edición
- Versión (de presupuesto)
- index.html SPA entry (root div, loads /src/main.tsx)
- Desarrollo local (.env.local, emuladores con dev@taller.test)
- Checklist de la consola Firebase/Google Cloud

## God Nodes (most connected - your core abstractions)
1. `FakeDataApi` - 107 edges
2. `Button()` - 62 edges
3. `useData()` - 59 edges
4. `formatEuros()` - 59 edges
5. `DataApi` - 55 edges
6. `Card()` - 53 edges
7. `vitest` - 50 edges
8. `notifyError()` - 45 edges
9. `Editor()` - 45 edges
10. `Input()` - 45 edges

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
- **Arquitectura en capas: domain puro, model zod, data, features, reglas** — claude_domain_layer, claude_model_schemas, claude_data_layer, claude_features_screens, claude_firestore_rules [EXTRACTED 1.00]
- **Esquema zod, firestore.rules y FakeDataApi deben mantenerse sincronizados** — claude_model_schemas, claude_firestore_rules, claude_fake_data_api, claude_new_field_checklist [EXTRACTED 1.00]
- **Del Ítem al Ítem canónico, Lista de materiales y Lista de compras** — glossary_item, glossary_item_canonico, glossary_lista_de_materiales, glossary_lista_de_compras, glossary_grupo_de_cajones [EXTRACTED 1.00]
- **Quote pricing pipeline (catalog -> item cost -> whole sheets -> totals)** — docs_plan_catalog, docs_plan_furniture_quote_item, docs_plan_furniture_cost_calculation, docs_plan_whole_sheet_rounding, docs_plan_quote_totals [EXTRACTED 1.00]
- **Wallet accounting (movements, money flow, partner balance, reintegro, dashboard)** — docs_plan_movements_collection, docs_plan_money_flow, docs_plan_partner_balance, docs_plan_out_of_pocket_reintegro, docs_plan_wallet_dashboard [EXTRACTED 1.00]
- **Ítem del presupuesto normalizado para precio, compras, PDF y 3D** — claude_furniture_item_schema, claude_drawers_model, src_domain_item_canonicalitem, src_domain_item_itemfronts, src_domain_quote_computequote [INFERRED 0.85]

## Communities (63 total, 8 thin omitted)

### Community 0 - "hooks.ts"
Cohesion: 0.05
Nodes (181): @hookform/resolvers@^7.0.3, react-hook-form@^7.91.0, @hookform/resolvers, lucide-react, react, react-hook-form, react-router-dom, AppRoutes() (+173 more)

### Community 1 - "model/wallet.ts"
Cohesion: 0.06
Nodes (54): zod, AUDIT_ACTIONS, AuditLog, AuditLogSchema, ServiceRatesSchema, supplierFields, AuditFields, AuditFieldsSchema (+46 more)

### Community 2 - "dashboard.ts"
Cohesion: 0.08
Nodes (46): AlertableClient, contactAlerts(), lastTouch(), matchesSearch(), normalizeText(), ACCEPTED, acceptedAmount(), Allocation (+38 more)

### Community 3 - "api.ts"
Cohesion: 0.07
Nodes (31): AuditEntry, Box, byCreatedDesc(), byDateDesc(), byMovementDesc(), byName(), Client, Contact (+23 more)

### Community 4 - "DataApi"
Cohesion: 0.05
Nodes (16): DataApi, WriteResult, EdgeBandingDataSchema, HardwareDataSchema, MaterialDataSchema, ClientData, ClientDataSchema, ContactDataSchema (+8 more)

### Community 5 - "quote.ts"
Cohesion: 0.08
Nodes (29): Ganancia estimada (computeQuote: costCents/profitCents), breakdown(), catalog, rates, catalog, rates, CanonicalDrawers, drawerGroups() (+21 more)

### Community 6 - "package.json"
Cohesion: 0.07
Nodes (43): devDependencies, eslint@^9.39.1, @eslint/js@^9.39.1, eslint-plugin-react-hooks@^7.0.1, eslint-plugin-react-refresh@^0.4.24, @firebase/rules-unit-testing@^6.0.0, firebase-tools@^15.35.0, globals@^16.5.0 (+35 more)

### Community 7 - "QuoteEditorPage.tsx"
Cohesion: 0.11
Nodes (36): Dialog(), MoneyInput(), applyStatus(), canTransition(), fallbackAcceptedQuote(), isAcceptedStatus(), itemFromTemplate(), newLocalId() (+28 more)

### Community 8 - "support.ts"
Cohesion: 0.11
Nodes (25): deleteDoc(), DEV, euros(), fields(), headers, Json, kpi(), listDocs() (+17 more)

### Community 9 - "firestoreApi.ts"
Cohesion: 0.13
Nodes (33): firebase, createFirestoreDataApi(), onError(), StoredMovementSchema, toStored(), watchList(), addContact(), addMovementVersion() (+25 more)

### Community 10 - "FakeDataApi"
Cohesion: 0.11
Nodes (3): Movement, seed(), FakeDataApi

### Community 11 - "furniture3d.ts"
Cohesion: 0.10
Nodes (26): three@0.186.1, three, Box3, COLORS, furnitureBoxes(), ItemGeometry, LaidOutItem, layoutItems() (+18 more)

### Community 12 - "Firestore data model (members, settings/workshop, clients, contacts, projects, boxes, movements, generalExpenses, catalog/*, templates, quotes, auditLog)"
Cohesion: 0.08
Nodes (33): 3D furniture viewer (three + @react-three/fiber, later phase), Audit fields + auditLog + movement soft delete, Catalog (materials, edgeBanding, hardware, services) with supplier and link, Contact alerts (nextContactAt overdue / N days) + WhatsApp button, Pure domain module src/domain/ (quote, balances, split calculations) with Vitest, Excel features incorporated (15 items: pending payments, waste factor, shopping list, shared purchases, multiplier...), Goal: replace Excel 'Calculo muebles presupuesto.xlsx' for 2-3 partners, Firestore data model (members, settings/workshop, clients, contacts, projects, boxes, movements, generalExpenses, catalog/*, templates, quotes, auditLog) (+25 more)

### Community 13 - "vitest"
Cohesion: 0.11
Nodes (19): @testing-library/react, vitest, addDays(), daysBetween(), pad(), toUtcMs(), today, SHARES (+11 more)

### Community 14 - "renderApp.tsx"
Cohesion: 0.12
Nodes (15): nacho, setup(), AuthContext, AuthContextValue, AuthProvider(), AuthState, storage, extrano (+7 more)

### Community 15 - "index.ts"
Cohesion: 0.10
Nodes (22): CatalogSeed, DB_MATERIALS, DEFAULT_SHEET, EXCEL_TEMPLATE_NAMES, EXCEL_TEMPLATES, excelSeed(), excelTemplates(), extra (+14 more)

### Community 16 - "shopping.ts"
Cohesion: 0.10
Nodes (16): catalog, rates, formatQty(), KIND_ORDER, NO_SUPPLIER, orderText(), ShoppingCatalog, ShoppingGroup (+8 more)

### Community 17 - "renderApp()"
Cohesion: 0.14
Nodes (9): @testing-library/user-event, seedCatalog(), openBlank(), openBlank(), quoteSetup(), setup(), setup(), newUser() (+1 more)

### Community 18 - "compilerOptions"
Cohesion: 0.08
Nodes (23): compilerOptions, allowImportingTsExtensions, baseUrl, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+15 more)

### Community 19 - "dependencies"
Cohesion: 0.09
Nodes (22): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, firebase@^13.2.0, @fontsource/calistoga@^5.3.0, @fontsource-variable/inter@^5.3.0, lucide-react@^1.70.0, react@^19.2.0 (+14 more)

### Community 20 - "quotePdf.ts"
Cohesion: 0.18
Nodes (18): ItemBreakdown, QuoteTotals, DescribableItem, describeDoors(), describeDrawers(), doorsLabel(), drawersLabel(), eur() (+10 more)

### Community 21 - "wallet.test.tsx"
Cohesion: 0.17
Nodes (10): withAdmin(), seedExpenses(), seedProject(), seed(), SHARES, seed(), seed(), SHARES (+2 more)

### Community 22 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+11 more)

### Community 23 - "main.tsx"
Cohesion: 0.20
Nodes (10): createFirebaseAuthService(), isActiveMember(), memberKey(), MemberDoc, config, getFirebase(), missingFirebaseEnv, useEmulators (+2 more)

### Community 24 - "FurnitureItemEditor.tsx"
Cohesion: 0.19
Nodes (13): Drawers, DrawersSection(), Handle, HANDLE_OPTIONS, HandleFields(), SlideSelect(), EMPTY_CATALOG, FurnitureDraft (+5 more)

### Community 25 - "money.ts"
Cohesion: 0.19
Nodes (13): equalShares(), centsToEuros(), eurFormatter, eurosToCents(), scaleRound(), sumCents(), allocateByShares(), allocateByWeights() (+5 more)

### Community 26 - "TourProvider.tsx"
Cohesion: 0.22
Nodes (9): react-dom@^19.2.0, react-dom, TOUR_STEPS, TOUR_VERSION, TourStep, TourContext, TourContextValue, isVisible() (+1 more)

### Community 27 - "seed-emulator.mjs"
Cohesion: 0.20
Nodes (12): audit, fields(), geShares, headers, iso(), movement(), mvBase, pad() (+4 more)

### Community 28 - "AppShell.tsx"
Cohesion: 0.27
Nodes (9): useAuth(), AppShell(), UserBadge(), Brand(), Logo(), NAV_ITEMS, NavItem, TourProvider() (+1 more)

### Community 29 - "pdf.ts"
Cohesion: 0.17
Nodes (9): jspdf@4.2.1, jspdf-autotable@5.0.9, jspdf, jspdf-autotable, downloadQuotePdf(), INK, MUTED, toDataUrl() (+1 more)

### Community 30 - "generalExpenses.ts"
Cohesion: 0.23
Nodes (8): dueFixedExpenses(), FixedExpenseLike, fixedExpenseStatus(), FixedStatus, monthKey(), MovementLike, alquiler, FIXED_STATUS_LABELS

### Community 31 - "Domain Docs"
Cohesion: 0.18
Nodes (10): docs/adr (Architecture Decision Records), Before exploring, read these, Domain Docs, /domain-modeling skill, File structure, Flag ADR conflicts, GLOSSARY-MAP.md (repos multi-contexto), Use the glossary's vocabulary (+2 more)

### Community 32 - "deploy.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, permissions, contents, branches, True (+3 more)

### Community 33 - "vite.config.ts"
Cohesion: 0.17
Nodes (8): @tailwindcss/vite@^4.3.5, vite@^7.3.1, vite-plugin-pwa@^2.0.0, @vitejs/plugin-react@^5.1.1, @tailwindcss/vite, vite, vite-plugin-pwa, @vitejs/plugin-react

### Community 34 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, coverage, dev, dev:emulators, lint, preview, test (+4 more)

### Community 35 - "Taller NN — guía para Claude (CLAUDE.md)"
Cohesion: 0.20
Nodes (8): CI y despliegue a GitHub Pages, Excel «Calculo muebles presupuesto.xlsx», App Taller NN (gestión de taller de carpintería), Taller NN — guía para Claude (CLAUDE.md), Stack: React 19 + TS + Vite + Tailwind + zod + Firebase (Spark, sin backend), docs/plan.md (plan original), README.md, SECURITY.md

### Community 36 - "MovementForm.tsx"
Cohesion: 0.22
Nodes (8): ACTION_LABELS, FIELD_LABELS, FORM_TYPES, SHOWN_INLINE, SplitRow, MEMBER_MOVEMENT_TYPES, MovementDataSchema, MovementType

### Community 37 - "src/data: DataApi, firestoreApi, repo, hooks"
Cohesion: 0.24
Nodes (7): allocateByWeights, src/data: DataApi, firestoreApi, repo, hooks, src/domain: lógica pura y testeada, src/features/<área>: pantallas por dominio, updateWithRev, Panel de la billetera (src/domain/dashboard.ts), auditLog inmutable de movimientos

### Community 38 - "jobs"
Cohesion: 0.20
Nodes (10): if, needs, runs-on, runs-on, runs-on, timeout-minutes, jobs, build (+2 more)

### Community 39 - "deploy"
Cohesion: 0.20
Nodes (10): environment, if, needs, permissions, runs-on, name, url, deploy (+2 more)

### Community 40 - "CanonicalItem"
Cohesion: 0.28
Nodes (6): Ítem canónico (src/domain/item.ts: canonicalItem, itemFronts), Cajones: handle (tirador/gola/push/ninguno), layout y groups, FurnitureItemSchema (kind mueble/tabla, doors.layout), CanonicalItem, itemFronts(), TemplatesTab()

### Community 41 - "firestore.rules: única barrera de seguridad real"
Cohesion: 0.31
Nodes (8): firestore.rules: única barrera de seguridad real, src/model: esquemas zod (COLLECTIONS, SETTINGS_DOCS) como contrato, Colección members (id = email en minúsculas, active, role), Puesta en marcha (Firebase Auth Google, members, reglas, variables de GitHub, Pages), Rol administrador (role = admin, no es socio), README Taller NN, Modelo de acceso (Google verificado + members/{email} activo), Seguridad de Taller NN

### Community 42 - "Issue tracker: GitHub (gh CLI)"
Cohesion: 0.25
Nodes (8): Etiquetas de triage (needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix), Bloqueos con dependencias nativas de GitHub, Issue tracker: GitHub (gh CLI), PRs como superficie de triage (no), Sub-issues, Wayfinding (mapa wayfinder:map con tickets hijos), Cinco roles de triage (needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix), Triage Labels

### Community 43 - "steps"
Cohesion: 0.31
Nodes (9): steps, steps, steps, steps, id, if, name, run (+1 more)

### Community 44 - "env"
Cohesion: 0.22
Nodes (9): CI, VITE_BASE, VITE_FIREBASE_API_KEY, VITE_FIREBASE_APP_ID, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_MESSAGING_SENDER_ID, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_STORAGE_BUCKET (+1 more)

### Community 45 - "with"
Cohesion: 0.22
Nodes (9): with, cache, distribution, java-version, name, node-version, path, persist-credentials (+1 more)

### Community 46 - "Issue tracker: GitHub"
Cohesion: 0.25
Nodes (7): Issue tracker GitHub (Frantejeda1993/App-NN) con gh, Conventions, Issue tracker: GitHub, Pull requests as a triage surface, Wayfinding operations, When a skill says "fetch the relevant ticket", When a skill says "publish to the issue tracker"

### Community 47 - "updates"
Cohesion: 0.25
Nodes (7): interval, updates, directory, open-pull-requests-limit, package-ecosystem, schedule, version

### Community 48 - "Convenciones (voseo rioplatense, inmutabilidad, archivos < 800 líneas)"
Cohesion: 0.33
Nodes (6): Convenciones (voseo rioplatense, inmutabilidad, archivos < 800 líneas), FakeDataApi (src/test/fakeApi.ts) debe imitar las reglas, Materiales favoritos primero (grupo «Favoritos»), notifyError / notifyWrite (src/lib/notify.ts), Tests junto al código con renderApp + FakeDataApi, TDD, useUnsavedChanges(dirty) + allowLeave()

### Community 49 - "Ítem canónico"
Cohesion: 0.33
Nodes (7): Grupo de cajones, Ítem, Ítem canónico, Lista de compras, Lista de materiales, Mueble, Tabla

### Community 50 - "App-NN Brand Mark (geometric N, black slate + walnut wood on cream)"
Cohesion: 0.52
Nodes (7): App-NN Brand Mark (geometric N, black slate + walnut wood on cream), Apple Touch Icon 180x180 (iOS home-screen icon, split black/walnut N mark), Maskable PWA Icon 512x512 (padded safe-zone N mark), PWA Install Icon 192x192 (split black/walnut N mark), PWA Install Icon 512x512 (split black/walnut N mark), PWA Icon 64x64 (small favicon-size N mark), In-App Logo (faceted N: black slate and walnut wood pieces)

### Community 51 - "tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 52 - "Sistema de diseño «Taller» (nogal, pizarra, crema)"
Cohesion: 0.50
Nodes (5): Accesibilidad (foco visible, contraste 4,5:1, reduced-motion, saltar al contenido), Tokens de color (background, card, primary, sidebar-*…), Sistema de diseño «Taller» (nogal, pizarra, crema), Tipografía: Calistoga (display) + Inter (sans) vía @fontsource, Componentes base src/components/ui (Button, Input, Field, Card, Badge, Dialog, Loading)

### Community 53 - "Tabla de protecciones (riesgo, protección, prueba)"
Cohesion: 0.40
Nodes (5): Sin conexión (PWA y caché local de Firestore), Content-Security-Policy como meta en el build (cspPlugin), Guardia contra marcos (frameGuard), safeHref (solo enlaces http(s) en el catálogo), Tabla de protecciones (riesgo, protección, prueba)

### Community 54 - "overrides"
Cohesion: 0.67
Nodes (3): @grpc/grpc-js, overrides, @firebase/firestore

## Knowledge Gaps
- **31 isolated node(s):** `Audit fields + auditLog + movement soft delete`, `Contact alerts (nextContactAt overdue / N days) + WhatsApp button`, `React Router HashRouter`, `Money as integer EUR cents, never floats`, `Firestore persistentLocalCache (basic offline support)` (+26 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 430 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `hooks.ts`, `model/wallet.ts`, `dashboard.ts`, `api.ts`, `quote.ts`, `package.json`, `QuoteEditorPage.tsx`, `support.ts`, `firestoreApi.ts`, `furniture3d.ts`, `renderApp.tsx`, `index.ts`, `shopping.ts`, `renderApp()`, `wallet.test.tsx`, `main.tsx`, `FurnitureItemEditor.tsx`, `money.ts`, `generalExpenses.ts`, `vite.config.ts`, `CanonicalItem`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **What connects `Audit fields + auditLog + movement soft delete`, `Contact alerts (nextContactAt overdue / N days) + WhatsApp button`, `React Router HashRouter` to the rest of the system?**
  _31 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `hooks.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05073649754500818 - nodes in this community are weakly interconnected._
- **Why does `CanonicalItem` connect `CanonicalItem` to `shopping.ts`, `furniture3d.ts`, `quotePdf.ts`, `quote.ts`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Should `model/wallet.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05605499735589635 - nodes in this community are weakly interconnected._
- **Why does `FurnitureItemSchema (kind mueble/tabla, doors.layout)` connect `CanonicalItem` to `firestore.rules: única barrera de seguridad real`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `dashboard.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08022598870056497 - nodes in this community are weakly interconnected._