# Taller NN

Gestión de un taller de carpintería: clientes, proyectos, presupuestos de muebles y la billetera de los socios.

## Presupuestos

**Ítem**:
Cada renglón con medidas de un presupuesto o de una plantilla: un **Mueble** o una **Tabla**.
_Avoid_: línea, producto

**Mueble**:
**Ítem** con cuerpo (laterales, techo, piso) que puede llevar estantes, divisiones, trasera, puertas y cajones.

**Tabla**:
**Ítem** de una sola pieza (largo × ancho × espesor), sin frentes, cajones, estantes, divisiones ni trasera.
_Avoid_: pieza suelta, placa (una placa es la hoja entera del material)

**Grupo de cajones**:
Conjunto de cajones iguales (misma guía y mismo tirador) dentro de un **Mueble**; un mueble puede tener varios grupos distintos.

**Ítem canónico**:
El **Ítem** tal como cuenta para el precio, la lista de compras, el PDF y la vista 3D: una **Tabla** sin nada de lo que no le corresponde y los cajones siempre expresados como **Grupos de cajones**.
_Avoid_: ítem efectivo, ítem normalizado

**Lista de materiales**:
Las placas enteras, los metros de canto y las unidades de herrajes que lleva un conjunto de **Ítems canónicos**, sin agrupar por proveedor.
_Avoid_: despiece, BOM

**Lista de compras**:
La **Lista de materiales** de los **Ítems** aceptados de un presupuesto, agrupada por proveedor y con lo ya comprado marcado.

**Versión**:
Cada edición numerada de un presupuesto (V1, V2…); una versión nueva es un presupuesto aparte que copia el anterior.
_Avoid_: revisión, copia

**Conflicto de edición**:
Situación en la que otro socio guardó el mismo presupuesto o proyecto mientras uno lo estaba editando.
