# Graph Report - App NN  (2026-12-03)

## Corpus Check
- 196 files · ~113,032 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 3, .example 1, .rules 1)

## Summary
- 1453 nodes · 4992 edges · 74 communities (62 shown, 12 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 85 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6dabd764`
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
- todayIso
- package.json
- AuthProvider.tsx
- quotePdf.ts
- generalExpenses.ts
- dependencies
- Reglas del dominio (no romper)
- compilerOptions
- percent.ts
- MovementDetailPage.tsx
- furniture3d.ts
- movementShape.test.ts
- FakeDataApi
- compilerOptions
- useQuoteSession.ts
- shopping.ts
- CatalogPage.tsx
- Reglas del dominio (no romper)
- seed-emulator.mjs
- Domain Docs
- .seedClient
- domain/wallet.ts
- theme.ts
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
- form.tsx
- wallet.test.tsx
- allocateByWeights
- quotePdf.test.ts
- dashboard.test.ts

## God Nodes (most connected - your core abstractions)
1. `FakeDataApi` - 110 edges
2. `Button()` - 71 edges
3. `formatEuros()` - 71 edges
4. `useData()` - 66 edges
5. `DataApi` - 59 edges
6. `Card()` - 57 edges
7. `vitest` - 55 edges
8. `Input()` - 52 edges
9. `notifyError()` - 52 edges
10. `cn()` - 50 edges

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

## Communities (74 total, 12 thin omitted)

### Community 0 - "hooks.ts"
Cohesion: 0.07
Nodes (136): lucide-react, react, react-router-dom, AppRoutes(), buttonVariants, Badge(), Card(), Loading() (+128 more)

### Community 1 - "Field"
Cohesion: 0.19
Nodes (19): Field(), Select(), ContactForm(), Drawers, DrawersSection(), Handle, HANDLE_OPTIONS, HandleFields() (+11 more)

### Community 2 - "dashboard.ts"
Cohesion: 0.17
Nodes (23): ACCEPTED, acceptedAmount(), Allocation, allocations(), collectedByProject(), CollectionRow, emptyAllocation(), futureIncome() (+15 more)

### Community 3 - "api.ts"
Cohesion: 0.09
Nodes (27): AuditEntry, Box, byCreatedDesc(), byDateDesc(), byMovementDesc(), byName(), Client, Contact (+19 more)

### Community 4 - "DataApi"
Cohesion: 0.05
Nodes (15): DataApi, WriteResult, QuoteSession, ClientData, ClientDataSchema, ContactDataSchema, ProjectData, ProjectDataSchema (+7 more)

### Community 5 - "vitest"
Cohesion: 0.10
Nodes (16): @testing-library/react, @testing-library/user-event, vitest, nacho, setup(), AuthProvider(), DataProvider(), openBlank() (+8 more)

### Community 6 - "support.ts"
Cohesion: 0.11
Nodes (25): deleteDoc(), DEV, euros(), fields(), headers, Json, kpi(), listDocs() (+17 more)

### Community 7 - "ProjectForm.tsx"
Cohesion: 0.15
Nodes (22): @hookform/resolvers, react-hook-form, Input(), Textarea(), formatPercent(), parsePercentInputs(), ClientForm(), ClientFormSchema (+14 more)

### Community 8 - "drawerGroups.test.ts"
Cohesion: 0.13
Nodes (13): Ganancia estimada del presupuesto, breakdown(), catalog, rates, drawerGroups(), drawerTotal(), CatalogLike, computeQuote() (+5 more)

### Community 9 - "Furniture3D.tsx"
Cohesion: 0.23
Nodes (11): @react-three/drei@10.7.9, @react-three/fiber@9.8.1, @react-three/drei, @react-three/fiber, Box3, sceneBounds(), Controls, FitCamera() (+3 more)

### Community 10 - "repo.ts"
Cohesion: 0.12
Nodes (38): Capa de datos (api, firestoreApi, repo, hooks), firebase, createFirestoreDataApi(), onError(), SettingsDoc, StoredMovementSchema, toStored(), warnUnreadable() (+30 more)

### Community 11 - "model/wallet.ts"
Cohesion: 0.05
Nodes (62): zod, HARDWARE_KIND_LABELS, HARDWARE_UNIT_LABELS, AUDIT_ACTIONS, AuditLog, AuditLogSchema, HARDWARE_KINDS, HARDWARE_UNITS (+54 more)

### Community 12 - "Firestore data model (members, settings/workshop, clients, contacts, projects, boxes, movements, generalExpenses, catalog/*, templates, quotes, auditLog)"
Cohesion: 0.08
Nodes (33): 3D furniture viewer (three + @react-three/fiber, later phase), Audit fields + auditLog + movement soft delete, Catalog (materials, edgeBanding, hardware, services) with supplier and link, Contact alerts (nextContactAt overdue / N days) + WhatsApp button, Pure domain module src/domain/ (quote, balances, split calculations) with Vitest, Excel features incorporated (15 items: pending payments, waste factor, shopping list, shared purchases, multiplier...), Goal: replace Excel 'Calculo muebles presupuesto.xlsx' for 2-3 partners, Firestore data model (members, settings/workshop, clients, contacts, projects, boxes, movements, generalExpenses, catalog/*, templates, quotes, auditLog) (+25 more)

### Community 13 - "todayIso"
Cohesion: 0.15
Nodes (19): AlertableClient, contactAlerts(), lastTouch(), matchesSearch(), normalizeText(), addDays(), daysBetween(), pad() (+11 more)

### Community 14 - "package.json"
Cohesion: 0.08
Nodes (34): devDependencies, @firebase/rules-unit-testing@^6.0.0, firebase-tools@^15.35.0, jsdom@^31.0.0, @playwright/test@1.64.1, tailwindcss@^4.3.5, @testing-library/jest-dom@^7.0.1, @testing-library/react@^16.3.3 (+26 more)

### Community 15 - "AuthProvider.tsx"
Cohesion: 0.07
Nodes (28): AuthContext, AuthContextValue, AuthState, storage, extrano, nacho, Probe(), useAuth() (+20 more)

### Community 16 - "quotePdf.ts"
Cohesion: 0.17
Nodes (18): CanonicalDrawers, canonicalItem, effectiveItem(), ItemShape, DrawerGroupLike, QuoteTotals, DescribableItem, describeDoors() (+10 more)

### Community 17 - "generalExpenses.ts"
Cohesion: 0.19
Nodes (11): dueFixedExpenses(), FixedExpenseLike, fixedExpenseStatus(), FixedStatus, monthKey(), MovementLike, parseBoxShares(), PaymentPart (+3 more)

### Community 18 - "dependencies"
Cohesion: 0.09
Nodes (22): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, firebase@^13.2.0, @fontsource/calistoga@^5.3.0, @fontsource-variable/inter@^5.3.0, @hookform/resolvers@^7.0.3, lucide-react@^1.70.0 (+14 more)

### Community 19 - "Reglas del dominio (no romper)"
Cohesion: 0.14
Nodes (16): Agent skills (issues, etiquetas, dominio), Arquitectura (React, Firebase, capas), Comandos npm del proyecto, Convenciones de codigo y UI, Despliegue CI a GitHub Pages, Sistema de diseno Taller (nogal, pizarra, crema), Capa de dominio pura (src/domain), FakeDataApi (debe imitar las reglas) (+8 more)

### Community 20 - "compilerOptions"
Cohesion: 0.08
Nodes (23): compilerOptions, allowImportingTsExtensions, baseUrl, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+15 more)

### Community 21 - "percent.ts"
Cohesion: 0.16
Nodes (16): scaleRound(), allocateByShares(), bpToPercent(), FULL_SHARE_BP, pctFormatter, percentToBp(), SharesValidation, validateShares() (+8 more)

### Community 22 - "MovementDetailPage.tsx"
Cohesion: 0.19
Nodes (20): distributionError(), splitGeneralExpensePayment(), centsToEuros(), eurFormatter, eurosToCents(), formatEuros(), parseEuros(), sumCents() (+12 more)

### Community 23 - "furniture3d.ts"
Cohesion: 0.17
Nodes (9): COLORS, furnitureBoxes(), ItemGeometry, LaidOutItem, m(), materialColor(), NameOf, PieceKind (+1 more)

### Community 24 - "movementShape.test.ts"
Cohesion: 0.40
Nodes (4): full, none, valid(), MovementDraft

### Community 25 - "FakeDataApi"
Cohesion: 0.07
Nodes (8): Movement, OpeningState, Quote, SettingsState, newUser(), WorkshopSettings, OpeningBalances, FakeDataApi

### Community 26 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+11 more)

### Community 27 - "useQuoteSession.ts"
Cohesion: 0.16
Nodes (23): applyStatus(), canTransition(), fallbackAcceptedQuote(), isAcceptedStatus(), newVersionInput(), nextStatuses(), projectPatchForQuote(), REOPEN_FROM (+15 more)

### Community 28 - "shopping.ts"
Cohesion: 0.14
Nodes (14): KIND_ORDER, MANUAL_PURCHASE_KEY, NO_SUPPLIER, pendingPurchases(), PURCHASE_CATEGORY, PurchaseExpense, purchaseExpenses(), ShoppingGroup (+6 more)

### Community 29 - "CatalogPage.tsx"
Cohesion: 0.10
Nodes (20): CatalogSeed, DB_MATERIALS, DEFAULT_SHEET, EXCEL_TEMPLATE_NAMES, EXCEL_TEMPLATES, excelSeed(), excelTemplates(), extra (+12 more)

### Community 30 - "Reglas del dominio (no romper)"
Cohesion: 0.24
Nodes (9): Item canonico (canonicalItem / itemFronts), Concurrencia optimista con rev, Reglas del dominio (no romper), Reglas de cajones y puertas, Items del presupuesto (mueble / tabla), Panel de la billetera (saldos y control), Movimientos de billetera (baja logica, auditLog), itemFronts() (+1 more)

### Community 31 - "seed-emulator.mjs"
Cohesion: 0.20
Nodes (12): audit, fields(), geShares, headers, iso(), movement(), mvBase, pad() (+4 more)

### Community 32 - "Domain Docs"
Cohesion: 0.17
Nodes (10): docs/adr (Architecture Decision Records), Before exploring, read these, Domain Docs, /domain-modeling skill, File structure, Flag ADR conflicts, GLOSSARY-MAP.md (repos multi-contexto), Use the glossary's vocabulary (+2 more)

### Community 33 - ".seedClient"
Cohesion: 0.23
Nodes (9): withAdmin(), seedExpenses(), seedProject(), seed(), seed(), setup(), seed(), seed() (+1 more)

### Community 34 - "domain/wallet.ts"
Cohesion: 0.24
Nodes (12): boxBalances(), boxDelta(), DIFF_FIELDS, diffMovement(), filterMovements(), isExpense(), MovementFilters, netEffect() (+4 more)

### Community 35 - "theme.ts"
Cohesion: 0.22
Nodes (12): AppliedTheme, applyTheme(), isChoice(), readThemeChoice(), resolveTheme(), setThemeChoice(), THEME_CHOICES, THEME_LABELS (+4 more)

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
Cohesion: 0.28
Nodes (7): react-dom@^19.2.0, react-dom, TOUR_STEPS, TOUR_VERSION, TourStep, isVisible(), TourOverlay()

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

### Community 55 - "QuoteEditorPage.tsx"
Cohesion: 0.13
Nodes (33): Button(), Dialog(), MoneyInput(), layoutItems(), ItemBreakdown, itemFromTemplate(), newLocalId(), doorsLabel() (+25 more)

### Community 56 - "pdf.ts"
Cohesion: 0.17
Nodes (9): jspdf@4.2.1, jspdf-autotable@5.0.9, jspdf, jspdf-autotable, downloadQuotePdf(), INK, MUTED, toDataUrl() (+1 more)

### Community 67 - "vite.config.ts"
Cohesion: 0.17
Nodes (8): @tailwindcss/vite@^4.3.5, vite@^7.3.1, vite-plugin-pwa@^2.0.0, @vitejs/plugin-react@^5.1.1, @tailwindcss/vite, vite, vite-plugin-pwa, @vitejs/plugin-react

### Community 69 - "form.tsx"
Cohesion: 0.17
Nodes (17): ButtonProps, control, formatQty(), orderText(), FieldDef, fromText(), Item, SafeParse (+9 more)

### Community 70 - "wallet.test.tsx"
Cohesion: 0.24
Nodes (8): seedCatalog(), openBlank(), quoteSetup(), setup(), seed(), seedWithShopping(), SHARES, today

### Community 71 - "allocateByWeights"
Cohesion: 0.32
Nodes (5): split(), DISTRIBUTION_CATEGORY, equalShares(), noQuotes, allocateByWeights()

### Community 72 - "quotePdf.test.ts"
Cohesion: 0.25
Nodes (6): RatesLike, pdfFileName(), catalog, client, rates, workshop

### Community 73 - "dashboard.test.ts"
Cohesion: 0.38
Nodes (6): DashboardInput, excelCase(), mv(), Shares, WalletMovement, movements()

## Knowledge Gaps
- **25 isolated node(s):** `Audit fields + auditLog + movement soft delete`, `Contact alerts (nextContactAt overdue / N days) + WhatsApp button`, `React Router HashRouter`, `Money as integer EUR cents, never floats`, `Firestore persistentLocalCache (basic offline support)` (+20 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 436 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `Field`, `dashboard.ts`, `api.ts`, `support.ts`, `drawerGroups.test.ts`, `repo.ts`, `model/wallet.ts`, `todayIso`, `package.json`, `AuthProvider.tsx`, `generalExpenses.ts`, `percent.ts`, `MovementDetailPage.tsx`, `furniture3d.ts`, `movementShape.test.ts`, `useQuoteSession.ts`, `shopping.ts`, `CatalogPage.tsx`, `Reglas del dominio (no romper)`, `domain/wallet.ts`, `materialsList.ts`, `drawersDoors.test.ts`, `vite.config.ts`, `panels.test.ts`, `wallet.test.tsx`, `allocateByWeights`, `quotePdf.test.ts`, `dashboard.test.ts`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **What connects `Audit fields + auditLog + movement soft delete`, `Contact alerts (nextContactAt overdue / N days) + WhatsApp button`, `React Router HashRouter` to the rest of the system?**
  _25 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `hooks.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06542827657378741 - nodes in this community are weakly interconnected._
- **Why does `FakeDataApi` connect `FakeDataApi` to `.seedClient`, `api.ts`, `DataApi`, `vitest`, `wallet.test.tsx`, `todayIso`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `api.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09268292682926829 - nodes in this community are weakly interconnected._
- **Why does `DataApi` connect `DataApi` to `hooks.ts`, `api.ts`, `repo.ts`, `FakeDataApi`, `CatalogPage.tsx`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `DataApi` be split into smaller, more focused modules?**
  _Cohesion score 0.053109713487071976 - nodes in this community are weakly interconnected._