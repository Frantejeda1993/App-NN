# Graph Report - App NN  (2026-12-03)

## Corpus Check
- 195 files · ~112,367 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 3, .example 1, .rules 1)

## Summary
- 1450 nodes · 4978 edges · 71 communities (60 shown, 11 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 85 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ebe564ad`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- hooks.ts
- Field
- dashboard.ts
- api.ts
- DataApi
- vitest
- support.ts
- ProjectForm.tsx
- drawerGroups.test.ts
- Furniture3D.tsx
- repo.ts
- model/wallet.ts
- Firestore data model (members, settings/workshop, clients, contacts, projects, boxes, movements, generalExpenses, catalog/*, templates, quotes, auditLog)
- AppShell.tsx
- package.json
- AuthProvider.tsx
- quotePdf.ts
- quotes.ts
- dependencies
- Reglas del dominio (no romper)
- compilerOptions
- GeneralExpenseFormPage.tsx
- MovementDetailPage.tsx
- furniture3d.ts
- movementShape.test.ts
- FakeDataApi
- compilerOptions
- useQuoteSession.ts
- shopping.ts
- CatalogPage.tsx
- Button
- seed-emulator.mjs
- Domain Docs
- OpeningBalancesTab.tsx
- index.ts
- quote.ts
- deploy.yml
- materialsList.ts
- scripts
- TourProvider.tsx
- eslint.config.js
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
- QuoteEditorPage.tsx
- pdf.ts
- Riesgos aceptados (validación parcial, cuota, copia offline, settings/opening)
- Conflicto de edición
- Versión (de presupuesto)
- index.html SPA entry (root div, loads /src/main.tsx)
- Desarrollo local (.env.local, emuladores con dev@taller.test)
- auditLog inmutable de movimientos
- Checklist de la consola Firebase/Google Cloud
- vite.config.ts
- panels.test.ts
- SimpleCatalogTab.tsx
- DistributionForm.tsx

## God Nodes (most connected - your core abstractions)
1. `FakeDataApi` - 110 edges
2. `Button()` - 71 edges
3. `formatEuros()` - 67 edges
4. `useData()` - 66 edges
5. `DataApi` - 59 edges
6. `Card()` - 57 edges
7. `vitest` - 55 edges
8. `notifyError()` - 52 edges
9. `Input()` - 50 edges
10. `react` - 49 edges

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

## Communities (71 total, 11 thin omitted)

### Community 0 - "hooks.ts"
Cohesion: 0.07
Nodes (124): lucide-react, react-router-dom, AppRoutes(), buttonVariants, Badge(), Card(), Loading(), DataContext (+116 more)

### Community 1 - "Field"
Cohesion: 0.16
Nodes (23): Field(), Select(), EdgeBanding, Hardware, Material, ContactForm(), Drawers, DrawersSection() (+15 more)

### Community 2 - "dashboard.ts"
Cohesion: 0.10
Nodes (32): ACCEPTED, acceptedAmount(), Allocation, allocations(), CollectionRow, DashboardInput, emptyAllocation(), IN_PROGRESS (+24 more)

### Community 3 - "api.ts"
Cohesion: 0.05
Nodes (25): AuditEntry, byCreatedDesc(), byDateDesc(), byMovementDesc(), byName(), Client, Contact, GeneralExpense (+17 more)

### Community 4 - "DataApi"
Cohesion: 0.05
Nodes (12): DataApi, WriteResult, PurchaseExpense, ClientData, ProjectData, TemplateData, BoxData, BoxDataSchema (+4 more)

### Community 5 - "vitest"
Cohesion: 0.08
Nodes (29): firebase, @testing-library/react, @testing-library/user-event, vitest, nacho, setup(), AuthProvider(), DataProvider() (+21 more)

### Community 6 - "support.ts"
Cohesion: 0.11
Nodes (25): deleteDoc(), DEV, euros(), fields(), headers, Json, kpi(), listDocs() (+17 more)

### Community 7 - "ProjectForm.tsx"
Cohesion: 0.15
Nodes (16): @hookform/resolvers, react-hook-form, Textarea(), ClientForm(), ClientFormSchema, ClientFormValues, EMPTY, ContactFormSchema (+8 more)

### Community 8 - "drawerGroups.test.ts"
Cohesion: 0.12
Nodes (12): breakdown(), catalog, rates, CatalogLike, computeQuote(), RatesLike, zeroRates, catalog (+4 more)

### Community 9 - "Furniture3D.tsx"
Cohesion: 0.15
Nodes (15): @react-three/drei@10.7.9, @react-three/fiber@9.8.1, three@0.186.1, @react-three/drei, @react-three/fiber, three, Box3, sceneBounds() (+7 more)

### Community 10 - "repo.ts"
Cohesion: 0.18
Nodes (25): createFirestoreDataApi(), addContact(), addMovementVersion(), auditOnCreate(), auditOnUpdate(), AuditStamp, cleanReason(), createDocument() (+17 more)

### Community 11 - "model/wallet.ts"
Cohesion: 0.08
Nodes (42): zod, AUDIT_ACTIONS, AuditLog, AuditLogSchema, supplierFields, AuditFieldsSchema, bpSchema, centsSchema (+34 more)

### Community 12 - "Firestore data model (members, settings/workshop, clients, contacts, projects, boxes, movements, generalExpenses, catalog/*, templates, quotes, auditLog)"
Cohesion: 0.08
Nodes (33): 3D furniture viewer (three + @react-three/fiber, later phase), Audit fields + auditLog + movement soft delete, Catalog (materials, edgeBanding, hardware, services) with supplier and link, Contact alerts (nextContactAt overdue / N days) + WhatsApp button, Pure domain module src/domain/ (quote, balances, split calculations) with Vitest, Excel features incorporated (15 items: pending payments, waste factor, shopping list, shared purchases, multiplier...), Goal: replace Excel 'Calculo muebles presupuesto.xlsx' for 2-3 partners, Firestore data model (members, settings/workshop, clients, contacts, projects, boxes, movements, generalExpenses, catalog/*, templates, quotes, auditLog) (+25 more)

### Community 13 - "AppShell.tsx"
Cohesion: 0.21
Nodes (12): useAuth(), AppShell(), UserBadge(), Brand(), Logo(), NAV_ITEMS, NavItem, control (+4 more)

### Community 14 - "package.json"
Cohesion: 0.08
Nodes (34): devDependencies, @firebase/rules-unit-testing@^6.0.0, firebase-tools@^15.35.0, jsdom@^31.0.0, @playwright/test@1.64.1, tailwindcss@^4.3.5, @testing-library/jest-dom@^7.0.1, @testing-library/react@^16.3.3 (+26 more)

### Community 15 - "AuthProvider.tsx"
Cohesion: 0.09
Nodes (20): AuthContext, AuthContextValue, AuthState, storage, extrano, nacho, Probe(), createFirebaseAuthService() (+12 more)

### Community 16 - "quotePdf.ts"
Cohesion: 0.22
Nodes (14): QuoteTotals, DescribableItem, describeDoors(), describeDrawers(), doorsLabel(), drawersLabel(), eur(), GROUP_HANDLE_TEXT (+6 more)

### Community 17 - "quotes.ts"
Cohesion: 0.11
Nodes (16): AdjustmentSchema, DOOR_LAYOUTS, DoorLayout, DRAWER_HANDLES, DrawerGroup, DrawerGroupSchema, DrawerHandle, FreeLineSchema (+8 more)

### Community 18 - "dependencies"
Cohesion: 0.10
Nodes (20): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, firebase@^13.2.0, @fontsource/calistoga@^5.3.0, @fontsource-variable/inter@^5.3.0, @hookform/resolvers@^7.0.3, lucide-react@^1.70.0 (+12 more)

### Community 19 - "Reglas del dominio (no romper)"
Cohesion: 0.10
Nodes (25): Agent skills (issues, etiquetas, dominio), Arquitectura (React, Firebase, capas), Item canonico (canonicalItem / itemFronts), Comandos npm del proyecto, Concurrencia optimista con rev, Convenciones de codigo y UI, Capa de datos (api, firestoreApi, repo, hooks), Despliegue CI a GitHub Pages (+17 more)

### Community 20 - "compilerOptions"
Cohesion: 0.08
Nodes (23): compilerOptions, allowImportingTsExtensions, baseUrl, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+15 more)

### Community 21 - "GeneralExpenseFormPage.tsx"
Cohesion: 0.06
Nodes (56): DISTRIBUTION_CATEGORY, equalShares(), dueFixedExpenses(), FixedExpenseLike, fixedExpenseStatus(), FixedStatus, monthKey(), MovementLike (+48 more)

### Community 22 - "MovementDetailPage.tsx"
Cohesion: 0.15
Nodes (22): centsToEuros(), eurFormatter, eurosToCents(), parseEuros(), sumCents(), diffMovement(), displaySign(), paidWithAmount() (+14 more)

### Community 23 - "furniture3d.ts"
Cohesion: 0.18
Nodes (10): COLORS, furnitureBoxes(), ItemGeometry, LaidOutItem, layoutItems(), m(), materialColor(), NameOf (+2 more)

### Community 24 - "movementShape.test.ts"
Cohesion: 0.40
Nodes (4): full, none, valid(), MovementDraft

### Community 25 - "FakeDataApi"
Cohesion: 0.09
Nodes (18): DistributionInput, Movement, withAdmin(), seedCatalog(), openBlank(), seedExpenses(), seedProject(), seed() (+10 more)

### Community 26 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+11 more)

### Community 27 - "useQuoteSession.ts"
Cohesion: 0.15
Nodes (26): Quote, applyStatus(), canTransition(), fallbackAcceptedQuote(), isAcceptedStatus(), newQuoteInput(), newVersionInput(), nextStatuses() (+18 more)

### Community 28 - "shopping.ts"
Cohesion: 0.13
Nodes (22): formatQty(), KIND_ORDER, MANUAL_PURCHASE_KEY, NO_SUPPLIER, orderText(), PendingPurchase, pendingPurchases(), PURCHASE_CATEGORY (+14 more)

### Community 29 - "CatalogPage.tsx"
Cohesion: 0.11
Nodes (24): DB_MATERIALS, DEFAULT_SHEET, EXCEL_TEMPLATE_NAMES, EXCEL_TEMPLATES, excelSeed(), excelTemplates(), extra, notFavorite (+16 more)

### Community 30 - "Button"
Cohesion: 0.28
Nodes (11): react, Button(), ButtonProps, Dialog(), itemFronts(), Furniture3D, Furniture3DView(), Geometry (+3 more)

### Community 31 - "seed-emulator.mjs"
Cohesion: 0.20
Nodes (12): audit, fields(), geShares, headers, iso(), movement(), mvBase, pad() (+4 more)

### Community 32 - "Domain Docs"
Cohesion: 0.17
Nodes (10): docs/adr (Architecture Decision Records), Before exploring, read these, Domain Docs, /domain-modeling skill, File structure, Flag ADR conflicts, GLOSSARY-MAP.md (repos multi-contexto), Use the glossary's vocabulary (+2 more)

### Community 33 - "OpeningBalancesTab.tsx"
Cohesion: 0.32
Nodes (7): Box, Member, MovementFormProps, COLUMNS, EMPTY_PERSON, OpeningEditor(), personTotal()

### Community 34 - "index.ts"
Cohesion: 0.18
Nodes (13): onError(), SettingsDoc, StoredMovementSchema, toStored(), warnUnreadable(), watchList(), RevUpdate, AuditFields (+5 more)

### Community 35 - "quote.ts"
Cohesion: 0.25
Nodes (11): CanonicalDrawers, canonicalItem, drawerGroups(), drawerTotal(), effectiveItem(), ItemShape, DrawerGroupLike, DrawerHandleLike (+3 more)

### Community 36 - "deploy.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, permissions, contents, branches, True (+3 more)

### Community 37 - "materialsList.ts"
Cohesion: 0.27
Nodes (11): areasOf(), drawerWidthMm(), edgeMeters(), golaDrawers(), itemAreas, itemEdgeLengthMeters(), itemMaterials, m2() (+3 more)

### Community 38 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, coverage, dev, dev:emulators, lint, preview, test (+4 more)

### Community 39 - "TourProvider.tsx"
Cohesion: 0.20
Nodes (10): react-dom@^19.2.0, react-dom, TOUR_STEPS, TOUR_VERSION, TourStep, TourContext, TourContextValue, useTour() (+2 more)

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

### Community 48 - "drawersDoors.test.ts"
Cohesion: 0.20
Nodes (4): catalog, rates, ServiceRatesSchema, FurnitureItemSchema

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

### Community 55 - "QuoteEditorPage.tsx"
Cohesion: 0.19
Nodes (24): Input(), MoneyInput(), formatEuros(), ItemBreakdown, itemFromTemplate(), newLocalId(), pdfFileName(), ItemEdit (+16 more)

### Community 56 - "pdf.ts"
Cohesion: 0.17
Nodes (9): jspdf@4.2.1, jspdf-autotable@5.0.9, jspdf, jspdf-autotable, downloadQuotePdf(), INK, MUTED, toDataUrl() (+1 more)

### Community 67 - "vite.config.ts"
Cohesion: 0.17
Nodes (8): @tailwindcss/vite@^4.3.5, vite@^7.3.1, vite-plugin-pwa@^2.0.0, @vitejs/plugin-react@^5.1.1, @tailwindcss/vite, vite, vite-plugin-pwa, @vitejs/plugin-react

### Community 69 - "SimpleCatalogTab.tsx"
Cohesion: 0.38
Nodes (6): FieldDef, fromText(), Item, SafeParse, SimpleCatalogTab(), toText()

### Community 70 - "DistributionForm.tsx"
Cohesion: 0.70
Nodes (4): distributionError(), DistributionForm(), submit(), toInput()

## Knowledge Gaps
- **25 isolated node(s):** `Audit fields + auditLog + movement soft delete`, `Contact alerts (nextContactAt overdue / N days) + WhatsApp button`, `React Router HashRouter`, `Money as integer EUR cents, never floats`, `Firestore persistentLocalCache (basic offline support)` (+20 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 436 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `hooks.ts`, `Field`, `dashboard.ts`, `DataApi`, `support.ts`, `drawerGroups.test.ts`, `repo.ts`, `model/wallet.ts`, `package.json`, `AuthProvider.tsx`, `GeneralExpenseFormPage.tsx`, `MovementDetailPage.tsx`, `furniture3d.ts`, `movementShape.test.ts`, `useQuoteSession.ts`, `shopping.ts`, `CatalogPage.tsx`, `materialsList.ts`, `drawersDoors.test.ts`, `vite.config.ts`, `panels.test.ts`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **What connects `Audit fields + auditLog + movement soft delete`, `Contact alerts (nextContactAt overdue / N days) + WhatsApp button`, `React Router HashRouter` to the rest of the system?**
  _25 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `hooks.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06853180682093042 - nodes in this community are weakly interconnected._
- **Why does `FakeDataApi` connect `FakeDataApi` to `OpeningBalancesTab.tsx`, `api.ts`, `DataApi`, `vitest`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `dashboard.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10121457489878542 - nodes in this community are weakly interconnected._
- **Why does `DataApi` connect `DataApi` to `hooks.ts`, `index.ts`, `api.ts`, `vitest`, `FakeDataApi`, `shopping.ts`, `CatalogPage.tsx`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Should `api.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05194805194805195 - nodes in this community are weakly interconnected._