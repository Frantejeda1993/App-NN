# Graph Report - App NN  (2026-12-02)

## Corpus Check
- 82 files · ~98,012 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1407 nodes · 4166 edges · 66 communities (58 shown, 8 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 92 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- quote.ts
- DataApi
- dashboard.ts
- AuthProvider.tsx
- ProjectForm.tsx
- form.tsx
- firestoreApi.ts
- api.ts
- support.ts
- FakeDataApi
- vitest
- react
- QuoteEditorPage.tsx
- Card()
- furniture3d.ts
- index.ts
- Firestore data model (members, settings/workshop, clients, contacts, projects, boxes, movements, generalExpenses, catalog/*, templates, quotes, auditLog)
- Button()
- hooks.ts
- model/wallet.ts
- firestore.rules: la única barrera de seguridad real
- WalletPage.tsx
- dependencies
- compilerOptions
- ProjectDetailPage.tsx
- FurnitureItemEditor.tsx
- quotePdf.ts
- Domain Docs
- domain/catalog.ts
- quotes.ts
- devDependencies
- dates.ts
- compilerOptions
- model/catalog.ts
- core.ts
- .watch()
- package.json
- seed-emulator.mjs
- .seedClient()
- eslint.config.js
- generalExpenses.ts
- FurnitureItemSchema (kind mueble/tabla, doors.layout)
- deploy.yml
- vite.config.ts
- scripts
- improvements.test.tsx
- Tabla de protecciones (riesgo, protección, prueba)
- jobs
- deploy
- steps
- env
- with
- updates
- ContactForm.tsx
- Issue tracker: GitHub
- pdf.ts
- App-NN Brand Mark (geometric N, black slate + walnut wood on cream)
- downloadQuotePdf()
- tour.test.tsx
- tsconfig.json
- allocateByWeights
- Ganancia estimada (computeQuote: costCents / profitCents)
- Versión (de presupuesto)
- index.html SPA entry (root div, loads /src/main.tsx)

## God Nodes (most connected - your core abstractions)
1. `FakeDataApi` - 103 edges
2. `Button()` - 66 edges
3. `Card()` - 55 edges
4. `DataApi` - 55 edges
5. `vitest` - 49 edges
6. `react` - 45 edges
7. `Input()` - 45 edges
8. `Loading()` - 43 edges
9. `Field()` - 38 edges
10. `lucide-react` - 35 edges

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
- **Configuración de agent skills (issues, triage, dominio)** — claude_agent_skills, docs_agents_issue_tracker_github_issues, docs_agents_triage_labels_triage_labels, docs_agents_domain_domain_docs [EXTRACTED 1.00]
- **Contrato espejado: zod, firestore.rules y FakeDataApi deben cambiar juntos** — claude_src_model_schemas, claude_firestore_rules, claude_fakedataapi, claude_campo_nuevo_checklist [EXTRACTED 1.00]
- **Del Ítem al Ítem canónico, Lista de materiales y Lista de compras** — glossary_item, glossary_item_canonico, glossary_lista_de_materiales, glossary_lista_de_compras, glossary_grupo_de_cajones [EXTRACTED 1.00]
- **Quote pricing pipeline (catalog -> item cost -> whole sheets -> totals)** — docs_plan_catalog, docs_plan_furniture_quote_item, docs_plan_furniture_cost_calculation, docs_plan_whole_sheet_rounding, docs_plan_quote_totals [EXTRACTED 1.00]
- **Wallet accounting (movements, money flow, partner balance, reintegro, dashboard)** — docs_plan_movements_collection, docs_plan_money_flow, docs_plan_partner_balance, docs_plan_out_of_pocket_reintegro, docs_plan_wallet_dashboard [EXTRACTED 1.00]

## Communities (66 total, 8 thin omitted)

### Community 0 - "quote.ts"
Cohesion: 0.08
Nodes (31): breakdown(), catalog, rates, catalog, rates, catalog, rates, CatalogLike (+23 more)

### Community 2 - "dashboard.ts"
Cohesion: 0.10
Nodes (41): ACCEPTED, acceptedAmount(), Allocation, allocations(), collectedByProject(), CollectionRow, DashboardInput, emptyAllocation() (+33 more)

### Community 3 - "AuthProvider.tsx"
Cohesion: 0.08
Nodes (24): nacho, setup(), AuthContext, AuthContextValue, AuthProvider(), AuthState, storage, extrano (+16 more)

### Community 4 - "ProjectForm.tsx"
Cohesion: 0.09
Nodes (33): AlertableClient, contactAlerts(), lastTouch(), matchesSearch(), normalizeText(), whatsappLink(), allocateByShares(), allocateByWeights() (+25 more)

### Community 5 - "form.tsx"
Cohesion: 0.11
Nodes (33): control, Field(), Input(), Select(), Textarea(), MoneyInput(), centsToEuros(), eurFormatter (+25 more)

### Community 6 - "firestoreApi.ts"
Cohesion: 0.11
Nodes (36): firebase, createFirestoreDataApi(), onError(), StoredMovementSchema, toStored(), watchList(), addContact(), addMovementVersion() (+28 more)

### Community 7 - "api.ts"
Cohesion: 0.09
Nodes (16): AuditEntry, Box, byCreatedDesc(), byDateDesc(), byMovementDesc(), Contact, DistributionInput, GeneralExpense (+8 more)

### Community 8 - "support.ts"
Cohesion: 0.11
Nodes (25): deleteDoc(), DEV, euros(), fields(), headers, Json, kpi(), listDocs() (+17 more)

### Community 10 - "vitest"
Cohesion: 0.11
Nodes (13): @testing-library/react, @testing-library/user-event, vitest, today, SHARES, today, SHARES, today (+5 more)

### Community 11 - "react"
Cohesion: 0.15
Nodes (25): react, DataContext, useData(), useMyEmail(), useContacts(), distributionError(), Info(), ClientForm() (+17 more)

### Community 12 - "QuoteEditorPage.tsx"
Cohesion: 0.10
Nodes (30): Dialog(), QuoteTotals, itemFromTemplate(), newLocalId(), STATUS_LABELS, pdfFileName(), Furniture3D, Furniture3DView() (+22 more)

### Community 13 - "Card()"
Cohesion: 0.21
Nodes (34): AppRoutes(), buttonVariants, Badge(), Card(), Loading(), useAllMembers(), useClients(), useMembers() (+26 more)

### Community 14 - "furniture3d.ts"
Cohesion: 0.09
Nodes (24): @react-three/drei@10.7.9, @react-three/fiber@9.8.1, @react-three/drei, @react-three/fiber, Box3, COLORS, furnitureBoxes(), ItemGeometry (+16 more)

### Community 15 - "index.ts"
Cohesion: 0.10
Nodes (23): SettingsState, applyStatus(), canTransition(), fallbackAcceptedQuote(), isAcceptedStatus(), newQuoteInput(), newVersionInput(), nextStatuses() (+15 more)

### Community 16 - "Firestore data model (members, settings/workshop, clients, contacts, projects, boxes, movements, generalExpenses, catalog/*, templates, quotes, auditLog)"
Cohesion: 0.08
Nodes (33): 3D furniture viewer (three + @react-three/fiber, later phase), Audit fields + auditLog + movement soft delete, Catalog (materials, edgeBanding, hardware, services) with supplier and link, Contact alerts (nextContactAt overdue / N days) + WhatsApp button, Pure domain module src/domain/ (quote, balances, split calculations) with Vitest, Excel features incorporated (15 items: pending payments, waste factor, shopping list, shared purchases, multiplier...), Goal: replace Excel 'Calculo muebles presupuesto.xlsx' for 2-3 partners, Firestore data model (members, settings/workshop, clients, contacts, projects, boxes, movements, generalExpenses, catalog/*, templates, quotes, auditLog) (+25 more)

### Community 17 - "Button()"
Cohesion: 0.12
Nodes (23): lucide-react, react-router-dom, sonner, useAuth(), AppShell(), UserBadge(), Brand(), Logo() (+15 more)

### Community 18 - "hooks.ts"
Cohesion: 0.12
Nodes (27): OpeningState, useLive(), none(), useClient(), useEdgeBanding(), useHardware(), useMaterials(), useMovementHistory() (+19 more)

### Community 19 - "model/wallet.ts"
Cohesion: 0.09
Nodes (29): AUDIT_ACTIONS, AuditLog, auditLogId(), AuditLogSchema, AuditFields, AuditFieldsSchema, emailKeySchema, idSchema (+21 more)

### Community 20 - "firestore.rules: la única barrera de seguridad real"
Cohesion: 0.08
Nodes (22): Convenciones (voseo, notifyError/notifyWrite, useUnsavedChanges, guardia doble envío, <800 líneas), FakeDataApi (debe comportarse como las reglas), firestore.rules: la única barrera de seguridad real, Movimiento reparto (fondo del taller a un socio, sin caja), Panel de la billetera (src/domain/dashboard.ts), settings/opening (saldos iniciales), src/data: DataApi, firestoreApi, repo, hooks, src/domain: lógica pura sin React ni Firebase (+14 more)

### Community 21 - "WalletPage.tsx"
Cohesion: 0.15
Nodes (18): useBoxes(), formatDateEs(), displaySign(), Amount(), ACTION_LABELS, FIELD_LABELS, FORM_TYPES, TYPE_LABELS (+10 more)

### Community 22 - "dependencies"
Cohesion: 0.08
Nodes (25): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, firebase@^13.2.0, @fontsource/calistoga@^5.3.0, @fontsource-variable/inter@^5.3.0, @hookform/resolvers@^7.0.3, lucide-react@^1.70.0 (+17 more)

### Community 23 - "compilerOptions"
Cohesion: 0.08
Nodes (23): compilerOptions, allowImportingTsExtensions, baseUrl, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+15 more)

### Community 24 - "ProjectDetailPage.tsx"
Cohesion: 0.20
Nodes (12): ButtonProps, StatusGroup, GROUP_LABELS, STATUS_LABELS, STATUS_TONES, WORKSHOP_LABEL, DateRow(), Cell() (+4 more)

### Community 25 - "FurnitureItemEditor.tsx"
Cohesion: 0.17
Nodes (17): EdgeBanding, Hardware, Material, Drawers, DrawersSection(), Handle, HANDLE_OPTIONS, HandleFields() (+9 more)

### Community 26 - "quotePdf.ts"
Cohesion: 0.15
Nodes (19): ItemBreakdown, DescribableItem, doorsLabel(), drawersLabel(), eur(), GROUP_HANDLE_TEXT, HANDLE_TEXT, itemMeasures() (+11 more)

### Community 27 - "Domain Docs"
Cohesion: 0.11
Nodes (18): Agent skills (issue tracker, triage labels, domain docs), docs/adr (Architecture Decision Records), Before exploring, read these, Domain Docs, /domain-modeling skill, File structure, Flag ADR conflicts, GLOSSARY-MAP.md (repos multi-contexto) (+10 more)

### Community 28 - "domain/catalog.ts"
Cohesion: 0.12
Nodes (11): CatalogSeed, DB_MATERIALS, DEFAULT_SHEET, EXCEL_TEMPLATE_NAMES, EXCEL_TEMPLATES, excelSeed(), extra, notFavorite (+3 more)

### Community 29 - "quotes.ts"
Cohesion: 0.09
Nodes (20): bpSchema, centsSchema, AdjustmentSchema, DOOR_LAYOUTS, DoorLayout, DRAWER_HANDLES, DrawerGroup, DrawerGroupSchema (+12 more)

### Community 30 - "devDependencies"
Cohesion: 0.10
Nodes (21): devDependencies, @firebase/rules-unit-testing@^6.0.0, jsdom@^31.0.0, @playwright/test@1.64.1, tailwindcss@^4.3.5, @testing-library/jest-dom@^7.0.1, @testing-library/react@^16.3.3, @testing-library/user-event@^14.6.8 (+13 more)

### Community 31 - "dates.ts"
Cohesion: 0.19
Nodes (15): addDays(), daysBetween(), pad(), relativeDays(), todayIso(), toUtcMs(), seedExpenses(), SHARES (+7 more)

### Community 32 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+11 more)

### Community 33 - "model/catalog.ts"
Cohesion: 0.12
Nodes (16): HARDWARE_KIND_LABELS, HARDWARE_UNIT_LABELS, EdgeBandingData, EdgeBandingDataSchema, HARDWARE_KINDS, HARDWARE_UNITS, HardwareData, HardwareDataSchema (+8 more)

### Community 34 - "core.ts"
Cohesion: 0.11
Nodes (17): nullableIsoDate, revSchema, ClientData, ClientDataSchema, ContactData, MEMBER_ROLES, MemberData, MemberDataSchema (+9 more)

### Community 35 - ".watch()"
Cohesion: 0.15
Nodes (3): byName(), Client, Quote

### Community 36 - "package.json"
Cohesion: 0.14
Nodes (13): firebase-tools@^15.35.0, @types/react-dom@^19.2.3, @vitest/coverage-v8@^4.1.12, @grpc/grpc-js, name, overrides, @firebase/firestore, private (+5 more)

### Community 37 - "seed-emulator.mjs"
Cohesion: 0.20
Nodes (12): audit, fields(), geShares, headers, iso(), movement(), mvBase, pad() (+4 more)

### Community 38 - ".seedClient()"
Cohesion: 0.27
Nodes (7): withAdmin(), seedProject(), seed(), seed(), seed(), seed(), seed()

### Community 39 - "eslint.config.js"
Cohesion: 0.15
Nodes (12): eslint@^9.39.1, @eslint/js@^9.39.1, eslint-plugin-react-hooks@^7.0.1, eslint-plugin-react-refresh@^0.4.24, globals@^16.5.0, typescript-eslint@^8.48.0, eslint, @eslint/js (+4 more)

### Community 40 - "generalExpenses.ts"
Cohesion: 0.23
Nodes (8): dueFixedExpenses(), FixedExpenseLike, fixedExpenseStatus(), FixedStatus, monthKey(), MovementLike, alquiler, FIXED_STATUS_LABELS

### Community 41 - "FurnitureItemSchema (kind mueble/tabla, doors.layout)"
Cohesion: 0.21
Nodes (12): Cajones: tirador, gola, push o ninguno; layout vertical/horizontal, doors.regulationCents (regulación de puertas por renglón), drawerGroups(i) / drawerTotal(i) en src/domain/quote.ts, effectiveItem, FurnitureItemSchema (kind mueble/tabla, doors.layout), Grupo de cajones, Ítem, Ítem canónico (+4 more)

### Community 42 - "deploy.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, permissions, contents, branches, True (+3 more)

### Community 43 - "vite.config.ts"
Cohesion: 0.17
Nodes (8): @tailwindcss/vite@^4.3.5, vite@^7.3.1, vite-plugin-pwa@^2.0.0, @vitejs/plugin-react@^5.1.1, @tailwindcss/vite, vite, vite-plugin-pwa, @vitejs/plugin-react

### Community 44 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, coverage, dev, dev:emulators, lint, preview, test (+4 more)

### Community 45 - "improvements.test.tsx"
Cohesion: 0.25
Nodes (6): seedCatalog(), openBlank(), openBlank(), quoteSetup(), setup(), setup()

### Community 46 - "Tabla de protecciones (riesgo, protección, prueba)"
Cohesion: 0.20
Nodes (10): Comandos npm (dev, emuladores, test, test:rules, test:e2e, lint, typecheck, build), Componentes base (Button, Input, Field, Card, Badge, Dialog, Loading), Despliegue: CI en push a main y GitHub Pages; acciones fijadas por SHA, Sistema de diseño «Taller» (nogal, pizarra, crema; tokens en src/index.css), Desarrollo local (.env.local, emuladores con dev@taller.test), Sin conexión (PWA y caché local de Firestore), Content-Security-Policy como meta en el build (cspPlugin), Guardia contra marcos (frameGuard) (+2 more)

### Community 47 - "jobs"
Cohesion: 0.20
Nodes (10): if, needs, runs-on, runs-on, runs-on, timeout-minutes, jobs, build (+2 more)

### Community 48 - "deploy"
Cohesion: 0.20
Nodes (10): environment, if, needs, permissions, runs-on, name, url, deploy (+2 more)

### Community 49 - "steps"
Cohesion: 0.31
Nodes (9): steps, steps, steps, steps, id, if, name, run (+1 more)

### Community 50 - "env"
Cohesion: 0.22
Nodes (9): CI, VITE_BASE, VITE_FIREBASE_API_KEY, VITE_FIREBASE_APP_ID, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_MESSAGING_SENDER_ID, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_STORAGE_BUCKET (+1 more)

### Community 51 - "with"
Cohesion: 0.22
Nodes (9): with, cache, distribution, java-version, name, node-version, path, persist-credentials (+1 more)

### Community 52 - "updates"
Cohesion: 0.25
Nodes (7): interval, updates, directory, open-pull-requests-limit, package-ecosystem, schedule, version

### Community 53 - "ContactForm.tsx"
Cohesion: 0.32
Nodes (6): zod, ContactFormSchema, ContactFormValues, QUICK_NEXT, CHANNEL_LABELS, CONTACT_CHANNELS

### Community 54 - "Issue tracker: GitHub"
Cohesion: 0.29
Nodes (6): Conventions, Issue tracker: GitHub, Pull requests as a triage surface, Wayfinding operations, When a skill says "fetch the relevant ticket", When a skill says "publish to the issue tracker"

### Community 55 - "pdf.ts"
Cohesion: 0.29
Nodes (3): INK, MUTED, WALNUT

### Community 56 - "App-NN Brand Mark (geometric N, black slate + walnut wood on cream)"
Cohesion: 0.52
Nodes (7): App-NN Brand Mark (geometric N, black slate + walnut wood on cream), Apple Touch Icon 180x180 (iOS home-screen icon, split black/walnut N mark), Maskable PWA Icon 512x512 (padded safe-zone N mark), PWA Install Icon 192x192 (split black/walnut N mark), PWA Install Icon 512x512 (split black/walnut N mark), PWA Icon 64x64 (small favicon-size N mark), In-App Logo (faceted N: black slate and walnut wood pieces)

### Community 57 - "downloadQuotePdf()"
Cohesion: 0.33
Nodes (6): jspdf@4.2.1, jspdf-autotable@5.0.9, jspdf, jspdf-autotable, downloadQuotePdf(), toDataUrl()

### Community 58 - "tour.test.tsx"
Cohesion: 0.47
Nodes (4): TOUR_STEPS, TOUR_VERSION, TourStep, newUser()

### Community 59 - "tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

## Knowledge Gaps
- **29 isolated node(s):** `Contact alerts (nextContactAt overdue / N days) + WhatsApp button`, `Money as integer EUR cents, never floats`, `Quote totals: accepted items + free lines + justified adjustments; optional VAT`, `index.html SPA entry (root div, loads /src/main.tsx)`, `Audit fields + auditLog + movement soft delete` (+24 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 489 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `quote.ts`, `dashboard.ts`, `AuthProvider.tsx`, `ProjectForm.tsx`, `form.tsx`, `firestoreApi.ts`, `support.ts`, `furniture3d.ts`, `index.ts`, `model/wallet.ts`, `FurnitureItemEditor.tsx`, `quotePdf.ts`, `domain/catalog.ts`, `devDependencies`, `dates.ts`, `package.json`, `generalExpenses.ts`, `vite.config.ts`, `improvements.test.tsx`, `tour.test.tsx`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **What connects `Contact alerts (nextContactAt overdue / N days) + WhatsApp button`, `Money as integer EUR cents, never floats`, `Quote totals: accepted items + free lines + justified adjustments; optional VAT` to the rest of the system?**
  _29 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `quote.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07541478129713423 - nodes in this community are weakly interconnected._
- **Why does `FakeDataApi` connect `FakeDataApi` to `DataApi`, `AuthProvider.tsx`, `.watch()`, `.seedClient()`, `api.ts`, `vitest`, `improvements.test.tsx`, `tour.test.tsx`, `dates.ts`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Should `DataApi` be split into smaller, more focused modules?**
  _Cohesion score 0.04081632653061224 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `dashboard.ts`, `AuthProvider.tsx`, `package.json`, `form.tsx`, `ProjectForm.tsx`, `QuoteEditorPage.tsx`, `Card()`, `furniture3d.ts`, `index.ts`, `Button()`, `hooks.ts`, `WalletPage.tsx`, `dependencies`, `ProjectDetailPage.tsx`, `FurnitureItemEditor.tsx`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `dashboard.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0977891156462585 - nodes in this community are weakly interconnected._