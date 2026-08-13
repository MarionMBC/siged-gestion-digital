# SIGED — Sistema Integral de Gestión y Expediente Digital

Plataforma de gestión documental, digitalización y expediente electrónico. La
configuración institucional inicial es **INPREMA — Instituto Nacional de
Previsión del Magisterio (Honduras)**, pero la arquitectura es genérica: cambiar
de institución es editar configuración, no tocar código.

> **Entorno demostrativo.** Todos los datos que trae el sistema son ficticios
> (nombres del tipo «María Ejemplo López») y así se anuncia en pantalla. No
> corresponden a personas reales ni constituyen el cuadro de clasificación
> documental oficial de ninguna institución.

---

## 1. El modelo: tres objetos y una relación

Todo el sistema gira alrededor de esta relación:

```
EXPEDIENTE  ↔  DOCUMENTO DIGITAL  ↔  UBICACIÓN DEL ORIGINAL FÍSICO
```

- **Expediente** — agrupa documentos de una persona, trámite, préstamo,
  contrato, proceso o asunto administrativo. Tiene tipo, checklist, completitud
  calculada, clasificación y ubicación.
- **Documento** — archivo digital con metadatos configurables, clasificación,
  versiones, OCR, checksum, lote de origen y ubicación del original.
- **Archivo físico** — árbol jerárquico configurable de hasta diez niveles
  (`Sede → Edificio → Área → Depósito → Pasillo → Estantería → Módulo → Nivel →
  Caja → Carpeta`) con código compuesto, p. ej.
  `SC-ED1-AC-DA-P03-E07-N04-C00125-F008`.

## 2. Módulos

| # | Módulo | Qué hace |
|---|---|---|
| 1 | Inicio | 13 indicadores y 7 gráficos, todos calculados sobre los datos vivos |
| 2 | Digitalización | Lotes con 10 estados, carga de archivos validada, avance |
| 3 | Expedientes | Ficha con 7 pestañas, checklist y completitud automática |
| 4 | Documentos | Listado y visor con metadatos, OCR, versiones, relaciones y auditoría |
| 5 | Archivo físico | Árbol de ubicaciones, contenido, etiquetas con QR real |
| 6 | Catálogo documental | Fondo → Sección → Serie → Subserie + tipos documentales |
| 7 | Búsqueda avanzada | Filtros combinables + texto completo sobre OCR y metadatos |
| 8 | Control de calidad | Cola de revisión, 9 criterios, aprobar/rechazar/corregir |
| 9 | Préstamos y movimientos | Ciclo solicitado → autorizado → entregado → devuelto |
| 10 | Retención documental | Plazos por serie, proyección, disposición y bloqueo legal |
| 11 | Reportes | 12 reportes con exportación CSV |
| 12 | Auditoría | Bitácora de todo, incluidos los accesos denegados |
| 13 | Administración | Usuarios, roles, tipos de expediente, checklists, metadatos |
| 14 | Configuración | Institución, branding, nomenclatura, niveles de archivo, carga e IA |

## 3. Arquitectura

```
src/nucleo/          Núcleo independiente de la interfaz
  modelo.ts            27 entidades; cada una documenta su tabla SQL destino
  permisos.ts          Matriz rol × módulo + clasificación máxima por rol
  repositorio.ts       ÚNICO punto de lectura/escritura: autoriza → ejecuta → audita
  consultas.ts         Indicadores, series, checklist, búsqueda, retención
  semilla*.ts          Configuración institucional y datos demostrativos
src/store/           Puente con React (zustand); no contiene reglas
src/routes/          Una ruta por módulo
src/components/      ui/ (shadcn) · comunes/ (piezas compartidas) · layout/
src/lib/qr.ts        Generador QR real (ISO/IEC 18004, nivel M, versiones 1-10)
```

### Autorización en tres barreras

1. **Navegación** — la barra lateral solo lista los módulos que el rol puede ver.
2. **Ruta** — entrar por URL a un módulo prohibido muestra «Acceso no
   autorizado» y **registra el intento** en la auditoría.
3. **Repositorio** — toda operación consulta `permisos.ts` antes de tocar datos.
   Si un botón se mostrara por error, la operación se rechaza igual.

Además, cada rol tiene una **clasificación máxima** (`público` → `interno` →
`confidencial` → `reservado`) y puede estar **limitado a su unidad**: ambas cosas
filtran las listas y bloquean la apertura de fichas.

### Estado de la capa de datos

El repositorio funciona hoy contra un driver en memoria con persistencia en
`localStorage`. La interfaz `DriverAlmacen` es el punto de conexión de un
backend real: implementarla contra Supabase/Lovable Cloud no obliga a cambiar
pantallas ni reglas de autorización. Las comprobaciones de `autorizar()` y
`visible*()` son el espejo de las políticas RLS que deben crearse del lado del
servidor.

## 4. Desarrollo

```bash
bun install
bun run dev        # http://localhost:8080
bun run build      # salida en .output/ (servidor Nitro para Node)
bun run lint
```

Acceso de demostración: cualquier correo y contraseña de 6+ caracteres; el
código de verificación es `482913`. El selector de rol del menú de usuario
permite comprobar en vivo el efecto de los permisos.

## 5. Convenciones

- El código y la interfaz están en **español**; los nombres de tabla objetivo,
  en inglés, están documentados en `src/nucleo/modelo.ts`.
- **Ningún número de pantalla está escrito a mano**: todo sale de
  `src/nucleo/consultas.ts`.
- **Ningún catálogo vive solo en el código**: series, tipos documentales, tipos
  de expediente, checklists, metadatos y niveles de archivo son administrables.
- **Ningún branding está repetido en componentes**: nombre, siglas, monograma,
  colores y nomenclatura salen de `ConfiguracionOrg`.
