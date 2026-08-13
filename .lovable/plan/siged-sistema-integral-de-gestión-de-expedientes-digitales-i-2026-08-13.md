# SIGED — Sistema Integral de Gestión de Expedientes Digitales (INJUPEM)

Frontend completo de demostración, sin backend: todos los datos son simulados en memoria y el estado vive en el navegador. 47 pantallas, español de Honduras, Lempiras, modo claro/oscuro.

## Ajuste técnico necesario

El proyecto ya está creado sobre **TanStack Start + TanStack Router** (enrutado por archivos en `src/routes/`). No se puede instalar `react-router-dom`: el enrutador es fijo. Todo el mapa de rutas se implementa igual, con la misma estructura de URLs y layouts anidados, usando TanStack Router (`createFileRoute`, `<Outlet />`, `<Link>`).

Además, Tailwind v4 en este proyecto se configura en `src/styles.css` (no hay `tailwind.config.ts`). Los tokens de color se definen ahí mismo con los valores HSL indicados, mapeados en `@theme inline`, con `darkMode` por clase `.dark`. El resto del sistema de diseño se respeta al pie de la letra.

El resto del stack se usa tal cual: shadcn/ui, lucide-react, recharts, sonner, date-fns (locale es), zustand, react-hook-form + zod.

## Protocolo de ejecución

- Primer archivo: `BUILD_STATUS.md` con las 10 fases sin marcar.
- Al terminar cada fase: marcar en `BUILD_STATUS.md`, avisar en una línea y arrancar la siguiente sin pedir permiso.
- Puntos de control con parada: fin de Fase 2 y fin de Fase 5.
- La app compila y navega al final de cada fase; ningún archivo pasa de 250 líneas; cero colores literales de Tailwind.

## Fases

**1. Cimientos** — tokens de color claro/oscuro, fuentes Sora/Inter/JetBrains Mono, `tabular-nums`, tipos del dominio en `src/types/`, helpers de moneda (`L 12,450.00`), fecha (`12 ago 2026`) e identidad (`0801-1985-01234`), componentes base: `StatusBadge`, `PageHeader`, `EmptyState`, `KpiCard`, `AvatarUser`, toggle de tema.

**2. Datos y estado** — generadores determinísticos en `src/data/`: 80 afiliados, 120 expedientes, 95 trámites, 40 cajas, 28 lotes, 12 usuarios, 250 eventos de auditoría, series de 12 meses, textos OCR. Stores de zustand con acciones reales (crear, aprobar, rechazar, mover de etapa, subir documento) y persistencia en localStorage. Coherencia referencial verificada. → **Punto de control**

**3. Shell y navegación** — sidebar colapsable con grupos e insignias, topbar con breadcrumbs, buscador global, command palette `⌘K`, selector de sede, notificaciones, tema; las 47 rutas creadas y navegables, layout del portal y 404.

**4. Autenticación** — login 50/50, OTP de 6 dígitos, recuperación, guard de rutas, sesión en zustand, cambio de rol de demostración.

**5. Panel de Control** — 4 KPIs animados con sparkline, área apilada de producción, dona por estado, barras por tipo y por analista, línea por etapa, tabla de trámites críticos, actividad reciente y mapa de calor de los 18 departamentos. → **Punto de control**

**6. Afiliados y Expedientes** — listado con filtros/orden/paginación/skeleton, wizard de alta en 4 pasos, ficha 360 con 8 pestañas, listado de expedientes y visor de 3 columnas (índice, documento SVG realista con zoom/rotación/teclado, panel de metadatos/anotaciones/historial/OCR).

**7. Trámites y Ventanilla** — Kanban de 6 columnas con arrastre funcional que registra historial, vista tabla, wizard de 5 pasos, detalle con línea de tiempo, requisitos y resolución, catálogo, turnos, citas y recepción con acuse y QR.

**8. Digitalización, Calidad, Archivo y Trazabilidad** — estación de captura con progreso simulado y validaciones, cola y revisión de calidad, inventario jerárquico, cajas con QR y carátula imprimible, lotes, préstamos, y diagrama horizontal de las 8 estaciones.

**9. Búsqueda, Reportes y Auditoría** — búsqueda con facetas y resaltado de coincidencias, centro de 12 reportes, constructor con vista previa en vivo, bitácora con fila expandible (antes/después) y heatmap 7×24, tabla de retención y expurgo.

**10. Administración, Portal y pulido** — usuarios, roles con matriz de permisos, catálogos, tipos documentales, plantillas, parámetros, integraciones, salud; portal del afiliado con layout propio; verificación pública por código; repaso de las 47 rutas en claro/oscuro y a 375/768/1440px.

## Componentes transversales

`PageHeader`, `DataTable`, `StatusBadge`, `SLAIndicator`, `KpiCard`, `EmptyState`, `Timeline`, `FilterBar`, `ConfirmDialog`, `DocumentPreview`, `QrCode`, `AvatarUser`, `ExportMenu`, `HondurasHeatmap`.
