# Taller NN — guía para Claude

App web de gestión de un taller de carpintería (2-3 socios): clientes y contactos, proyectos,
presupuestos de muebles (con cálculo de placas, PDF y vista 3D), lista de compras y billetera
(cajas, movimientos, gastos generales, reparto de ganancias entre socios y el taller).
Reemplaza el Excel «Calculo muebles presupuesto.xlsx». Plan original: [docs/plan.md](docs/plan.md).
Seguridad: [SECURITY.md](SECURITY.md). Puesta en marcha: [README.md](README.md).

## Antes de responder o de tocar código: usar el grafo (graphify)

El repo trae un grafo de conocimiento del código y la documentación en `graphify-out/`:

- `graphify-out/GRAPH_REPORT.md`: comunidades (áreas del código), nodos centrales, conexiones
  sorprendentes y preguntas sugeridas. **Leelo primero** para orientarte.
- `graphify-out/graph.json`: el grafo. Consultalo antes de buscar a mano:
  - `graphify query "<pregunta>"`: contexto amplio (BFS); `--dfs` para seguir un camino.
  - `graphify path "A" "B"`: cómo se conectan dos piezas.
  - `graphify explain "X"`: qué es un nodo y con qué se relaciona.
- `graphify-out/graph.html`: el mismo grafo, interactivo, para abrir en el navegador.

Si `graphify` no está instalado: `pipx install graphifyy` (o `uv tool install graphifyy`).
No necesita ninguna API key.

### Mantener el grafo actualizado (obligatorio)

- **Después de cambiar código** (`.ts`, `.tsx`, `.js`, `.mjs`, `.json`, `.yml`), y antes del commit:
  `graphify update .` (solo AST, gratis, sin modelo). Si borraste o moviste archivos y se niega a
  achicar el grafo: `graphify update . --force`.
- **Después de cambiar documentación** (`*.md`, `docs/`) o imágenes: correr `/graphify . --update`
  (extracción semántica solo de lo que cambió).
- Commitear `graphify-out/graph.json`, `graphify-out/GRAPH_REPORT.md`, `graphify-out/graph.html` y
  `graphify-out/manifest.json` junto con el cambio. El resto de `graphify-out/` (caché, rutas
  locales) está en `.gitignore`.
- Opcional, por clon: `graphify hook install` reconstruye el grafo del código en cada commit.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm ci` | Instala dependencias |
| `npm run dev` | Desarrollo contra el Firebase real (`.env.local`) |
| `npm run dev:emulators` | Desarrollo con emuladores y datos de prueba (Java 21+) |
| `npm test` | Tests unitarios y de componentes (Vitest + jsdom) |
| `npm run test:rules` | Tests de `firestore.rules` en el emulador (**Java 21+**) |
| `npm run test:e2e` | Playwright contra los emuladores (Java 21+) |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm run build` | Build de producción (inyecta la CSP) |

Antes de dar algo por terminado: `npm run lint`, `npm run typecheck` y `npm test` en verde. Si
tocaste `firestore.rules`, también `npm run test:rules` (o el CI, que corre con Java 21).

## Arquitectura

- **Stack:** React 19 + TypeScript + Vite, Tailwind, react-hook-form + zod, Firebase (Auth con
  Google + Firestore, plan Spark, **sin backend ni Cloud Functions**), PWA, GitHub Pages.
- `src/domain/`: lógica **pura** y testeada (dinero, porcentajes, presupuestos, panel de la
  billetera, reparto, ciclo de vida del presupuesto, lista de compras, 3D). Sin React ni Firebase.
- `src/model/`: esquemas zod de cada colección (`COLLECTIONS`, `SETTINGS_DOCS`). Son el contrato.
- `src/data/`: `api.ts` (interfaz `DataApi`), `firestoreApi.ts` (implementación real, lectura en
  vivo con `onSnapshot`), `repo.ts` (escrituras: auditoría, lotes, `updateWithRev`, movimientos
  versionados), `hooks.ts` (`useX()`: `undefined` = cargando).
- `src/test/fakeApi.ts`: `FakeDataApi` en memoria para tests. **Debe comportarse como las reglas**
  (rechazos asíncronos, `rev`, solo borradores se borran, etc.): si cambiás una regla, cambiá el fake.
- `src/features/<área>/`: pantallas por dominio (clients, projects, quotes, furniture, wallet,
  catalog, home, tour). `src/components/ui/`: componentes base.
- `firestore.rules`: **la única barrera de seguridad real**. Espeja los esquemas zod.

## Reglas del dominio (no romper)

- **Dinero en céntimos enteros**; porcentajes en puntos básicos (10000 = 100 %). Repartos con
  `allocateByWeights` (la suma de las partes siempre es el total). Nunca floats guardados.
- **Movimientos:** nunca se borran (baja lógica con motivo obligatorio); cada alta/edición/baja
  sube `version` y escribe `auditLog/{id}_v{n}` en el mismo lote. Las reglas exigen los campos
  según el tipo. Tipos: cobro, gasto_proyecto, gasto_general, retiro, aporte, transferencia,
  reintegro, **reparto** (pasa fondo del taller a un socio, sin caja).
- **Concurrencia:** presupuestos y proyectos llevan `rev`; toda escritura va por `updateWithRev`
  (sube `rev` en 1 y las reglas lo exigen). Un presupuesto y su proyecto se guardan en un lote.
- **Ítems del presupuesto** (`FurnitureItemSchema`): `kind` = `mueble` o `tabla` (pieza suelta:
  ancho = largo, alto = ancho, espesor = `structure.thicknessMm`; sin puertas, cajones, estantes,
  divisiones ni trasera aunque hayan quedado cargados). `doors.layout` = `horizontal` (lado a lado) o
  `vertical` (una sobre otra): solo cambia la vista 3D y la descripción, no el precio.
- **Cajones** (`drawers.handle`): `tirador` (del catálogo, `handleHardwareId`, uno por cajón),
  `gola` (suma `golaHeightMm` de madera de frente y `laborPerGolaCents` de mano de obra por cajón,
  ambas en Tarifas), `push` o `ninguno`. `drawers.layout` = `vertical` (uno sobre otro) u
  `horizontal` (uno al lado de otro: la gola usa el ancho de cada cajón). `drawers.groups` =
  cajones con características distintas (cantidad, guía, tirador); si hay grupos mandan ellos y
  el total es la suma. **Puertas**: `doors.regulationCents` = importe a mano por regulación (del
  renglón, no × cantidad).
- **Ítem canónico** (`src/domain/item.ts`): precio, compras, PDF y 3D leen el ítem por
  `canonicalItem(i)` (tabla sin frentes; cajones siempre como `drawers.groups` + `drawers.total`, sin
  los campos sueltos). Las funciones públicas reciben el ítem guardado y lo convierten adentro; la UI
  que solo muestra usa `itemFronts(i)`. Nunca leer `drawers.count` ni preguntar por `kind` para
  saber si hay frentes; solo los editores trabajan sobre la forma guardada.
- **Ganancia estimada** (`computeQuote` → `costCents` / `profitCents` y sus versiones `accepted*`):
  subtotal sin IVA − (placas + corte + cantos + herrajes). La mano de obra cuenta como ganancia.
- **Conflictos al editar un presupuesto**: se detectan por `rev`, nunca por `updatedAt` (la hora
  estimada → confirmada de Firestore daba falsos conflictos).
- **Panel de la billetera** (`src/domain/dashboard.ts`): lo de cada uno = saldo inicial +
  proyectos − gastos generales + aportes − retiros + deuda del taller + reparto. La ganancia de un
  proyecto **en curso** (pendiente, en proceso, entregado) no se reparte: va a `estimated`
  («Ganancia estimada (en curso)», con la participación vigente) y pasa a `projects` al cerrarlo
  (`isProjectClosed`); en un proyecto cerrado la participación ya no se edita. En la tabla, la columna de lo
  estimado muestra además «Quedaría» = le corresponde + estimado. Control: la suma de
  todos + lo estimado = cajas − gastos pendientes. Saldos iniciales en `settings/opening`.
- **Aceptación parcial**: al pasar a `aceptado_parcial` se pregunta si recalcular; `recalcAccepted`
  (del presupuesto) hace que `computeQuote` calcule lo aceptado solo con esos muebles
  (`acceptedItems`, `recalculated`).
- **Canto**: `edgeBanding.percentBp` = % de los bordes del mueble (`itemEdgeLengthMeters`, piezas de
  la vista 3D sin trasera); `edgeMeters` lo pasa a metros. Sin porcentaje (ítems viejos) manda `meters`.
- **Gastos generales**: `shares` = «Cómo se divide el gasto» entre socios y taller (manda en el
  panel). `payBoxes` = cajas de donde se paga habitualmente (id → bp, suman 100 % o vacío): solo
  precarga el pago (`suggestBoxAmounts`); solo los fijos lo tienen. Un **esporádico** nuevo se carga y
  se paga en el mismo formulario (`GeneralExpenseFormPage`): «Cómo se divide el gasto» es del gasto y «¿Con qué
  se pagó?» es el mismo bloque que al pagar un fijo (`PaymentSourceFields` + `usePaymentSource`), o queda
  pendiente de pago. Un pago se puede repartir entre varias cajas (con un
  **importe** por caja, no %, que tiene que sumar el total menos lo del socio) y/o una parte del
  bolsillo de un socio (`splitGeneralExpensePayment`, deuda del taller con él): un `gasto_general` por parte, en un
  solo lote (`createMovements`). Al marcar pagado un gasto pendiente se confirma el importe
  (`paidWithAmount` ajusta en proporción las partes entre proyectos).
- **Cambiar el total del presupuesto** (`totalChange` del presupuesto: `totalCents` con IVA, `excludedIds`,
  `by`, `at`): queda guardado y se puede modificar o deshacer (`features/quotes/TotalChange.tsx`). `computeQuote`
  lo aplica sobre los precios calculados con `distributeQuoteTotal` (`src/domain/quoteTotal.ts`): la diferencia
  del subtotal va a los muebles no exceptuados en proporción a su precio (`ItemBreakdown.changeCents`), sin tocar
  `finalPriceCents`. Si ya no se puede aplicar (muebles en negativo) avisa y usa el calculado
  (`totals.totalChange.error`). Líneas libres y ajustes no se tocan.
- **Motivo del cambio**: `updateMovement(..., reason)` lo guarda en `auditLog.reason` (opcional).
- **Lo que falta comprar** (`pendingPurchases`, `src/domain/shopping.ts`): líneas de la lista de
  compras del presupuesto aceptado sin marcar como compradas (los herrajes a mano usan
  `MANUAL_PURCHASE_KEY`). Registrarlas (`purchaseExpenses` → `createPurchaseExpense`) crea un gasto
  de proyecto pendiente de pago por proveedor y marca las líneas en `purchased`, en un solo lote con
  el `rev` del presupuesto. Se ofrece al registrar un cobro y desde la ficha del proyecto.
- **Tareas** (`tasks`, `TaskDataSchema`): se cargan y marcan en Inicio (`features/home/TasksCard`), con
  comentarios dentro del documento (lista, tope 200) y `rev` como presupuestos y proyectos; se editan
  (`TaskForm`, mismo formulario que el alta) y se borran desde la fila. Fecha opcional (`startDate` + `days`)
  y hora opcional `startTime` ("HH:MM", solo con fecha; en el calendario va delante del título).
- **Calendario** (`src/domain/calendar.ts`, ruta `/calendario`, enlazada desde Inicio): proyectos con
  `scheduleStart` + `scheduleDays` (no cancelados ni archivados) y tareas con fecha; días corridos. Lo hecho
  (tarea hecha, proyecto cerrado) se muestra tachado y no cuenta para superposiciones. Al aceptar un
  presupuesto con proyecto se abre `ScheduleDialog`: avisa con qué se superpone y cuántos días, propone el
  primer día libre (`suggestStart`) y deja guardar igual o seguir sin fecha; las fechas van en el mismo lote
  que el presupuesto (`save(next, msg, projectExtra)` en `useQuoteSession`).
- **Campo nuevo en un documento** ⇒ actualizar esquema zod, `firestore.rules` (listas `hasOnly`),
  `FakeDataApi`, tests de reglas, y **publicar las reglas antes de desplegar la app**
  (`npx firebase deploy --only firestore:rules`): el CI prueba las reglas pero no las publica.
  Esa lista vale para campos de **primer nivel**. Lo que va dentro de listas (los ítems del
  presupuesto con sus puertas y cajones, líneas libres, ajustes) **solo lo valida el esquema zod**:
  las reglas solo miran que sea una lista y su largo (no recorren elementos por el tope de
  evaluación de Firestore). Un campo nuevo dentro de un ítem: esquema, `FakeDataApi` si hace falta,
  y nada en `firestore.rules`.

## Sistema de diseño («Taller»)

Sale del logo: **nogal** (principal), **pizarra** (menú lateral, velo de diálogos) y **crema** (fondo).
Todo está en `src/index.css`:

- **Colores solo por token**: `background`, `card`, `foreground`, `muted(-foreground)`, `border`,
  `input`, `primary`, `secondary`, `accent`, `destructive`, `success`, `warning`, `ring`,
  `sidebar-*`. **Nunca** clases de paleta sueltas (`amber-600`, `emerald-500`…) ni hex en componentes.
- **Modos de color**: cada token tiene tres versiones según `data-theme` en `<html>`: `light`,
  `dark` y `bw` («Alto contraste (OLED)»: superficies en negro puro separadas por bordes, texto blanco, nogal y
  estados en colores vivos; nada de grises casi negros, que en OLED/WOLED se ven manchados). En Ajustes se elige
  Automático (por defecto: sigue `prefers-color-scheme`), Claro, Oscuro o Alto contraste; se guarda
  en `localStorage` (`taller-theme`, por dispositivo). `public/theme-init.js` lo aplica antes del
  primer pintado (archivo propio: la CSP no admite scripts en línea) y `src/lib/theme.ts` después;
  si cambiás la clave o los valores, cambiá los dos. **Ninguna información solo por color** (texto, signo,
  ícono o barra además del color). Los tintes translúcidos (`bg-primary/12`, `border-primary/40`,
  `hover:bg-primary/90`) sobre negro dan grises casi negros: donde se usen, agregar la variante `bw:`
  (definida en `index.css`) con contornos o colores plenos, p. ej.
  `bw:bg-transparent bw:ring-current` (como en `Badge`).
  La vista 3D conserva los colores de los materiales (es contenido, no interfaz).
- **Tipografía**: `font-display` = Calistoga (los `h1` la usan solos; títulos de diálogo y marca),
  `font-sans` = Inter (todo lo demás). Fuentes empaquetadas con `@fontsource` (no Google Fonts:
  CSP y modo sin conexión). Números en tablas con cifras tabulares.
- **Componentes base** (`src/components/ui/`): `Button` (default, secondary, outline, ghost,
  destructive; 44 px de alto en celular), `Input`/`Select`/`Textarea` (16 px de letra en celular),
  `Field`, `Card` (sombra `shadow-sm`), `Badge` (default, success, warning, danger, muted),
  `Dialog`, `Loading` (esqueleto con `role="status"`; usarlo en lugar de un texto «Cargando…»).
- Elevación: `shadow-xs/sm/md/lg` (tinte cálido). Radios: `rounded-lg` controles, `rounded-xl`
  tarjetas, `rounded-2xl` diálogos.
- Accesibilidad: foco visible siempre, contraste ≥ 4,5:1 en ambos temas, `prefers-reduced-motion`
  respetado, enlace «Saltar al contenido», sin información solo por color.

## Convenciones

- UI y mensajes en **español rioplatense con voseo** («Elegí», «Guardá»). Comentarios en español.
- Actualizaciones inmutables; nada de `console.log` en la app; manejar errores con
  `notifyError` / `notifyWrite` (`src/lib/notify.ts`). Escrituras: `WriteResult.committed` puede
  quedar pendiente sin conexión; no esperarla para navegar.
- Formularios de edición: `useUnsavedChanges(dirty)` (`src/lib`) avisa al salir con cambios sin
  guardar; llamar `allowLeave()` antes de navegar al guardar o cancelar. Necesita el router "de
  datos" (`createHashRouter` en `main.tsx`, `createMemoryRouter` en `renderApp`).
- Materiales `favorite`: aparecen primero (grupo «Favoritos») al elegir material del mueble.
- Botones que crean algo: guardia contra doble envío (`useRef`). Formularios: validar con zod y
  mostrar el error junto al campo.
- Tests junto al código (`*.test.ts(x)`), con `renderApp` + `FakeDataApi`. TDD para lógica nueva.
- Archivos de menos de 800 líneas; componentes grandes se parten (ver `features/quotes/`).

## Despliegue

Cada push a `main` corre lint, typecheck, tests unitarios, tests de reglas y e2e, y si pasan
publica en GitHub Pages (`https://frantejeda1993.github.io/App-NN/`). Las acciones del CI están
fijadas por SHA (Dependabot las actualiza).

## Agent skills

### Issue tracker

Issues en GitHub (`Frantejeda1993/App-NN`), con el CLI `gh`. See `docs/agents/issue-tracker.md`.

### Triage labels

Las cinco etiquetas por defecto: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` y `docs/adr/` en la raíz (se crean cuando hagan falta). See `docs/agents/domain.md`.
