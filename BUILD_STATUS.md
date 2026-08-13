# SIGED — Estado de construcción

Sistema Integral de Gestión de Expedientes Digitales · INPREMA

> Nota técnica: el proyecto usa **TanStack Router** (enrutado por archivos en `src/routes/`)
> en lugar de react-router-dom, y **Tailwind v4** con tokens en `src/styles.css`
> (no existe `tailwind.config.ts`). Las URLs del mapa de rutas se respetan íntegramente.

## Fases

- [x] **Fase 1 — Cimientos** COMPLETA
  - `src/styles.css` (tokens claro/oscuro, fuentes Sora/Inter/JetBrains Mono, utilidades `num` y `gradiente-institucional`)
  - `src/routes/__root.tsx` (fuentes, metadatos, Toaster, sincronización de tema)
  - `src/types/dominio.ts`, `src/lib/formato.ts`, `src/lib/estados.tsx`
  - `src/components/comunes/`: `StatusBadge`, `PageHeader`, `EmptyState`, `KpiCard`, `AvatarUser`, `ToggleTema`
  - `src/hooks/useContador.ts`, `src/store/temaStore.ts`
  - Variantes propias en `ui/button.tsx` (acento, exito, suave, institucional) y `ui/badge.tsx` (exito, advertencia, info, acento, peligro, neutro, suave)
- [x] **Fase 2 — Datos y estado** COMPLETA
  - `src/data/`: `aleatorio.ts` (semilla determinística), `catalogos.ts`, `nombres.ts`, `usuarios.ts` (12),
    `afiliados.ts` (80), `expedientes.ts` (120), `tramites.ts` (95), `archivo.ts` (40 cajas · 28 lotes · 18 préstamos),
    `auditoria.ts` (250 eventos + matriz 7×24), `series.ts` (12/24 meses), `notificaciones.ts` (6)
  - `src/store/`: `datosStore.ts` (mover trámite, requisitos, expedientes, cajas, préstamos, lotes, auditoría),
    `sesionStore.ts`, `uiStore.ts`, `filtrosStore.ts`, `temaStore.ts`
  - Coherencia verificada: trámites y expedientes apuntan a afiliados existentes; lotes a cajas existentes.
- [x] **Fase 3 — Shell y navegación** COMPLETA
  - `src/lib/navegacion.ts` (5 grupos · 16 módulos), layout `src/routes/_panel.tsx` con atajos `G + tecla`
  - `src/components/layout/`: `BarraLateral` (colapsable, tooltips), `BarraSuperior` (sede, cuenta, tema, menú móvil),
    `PanelNotificaciones`, `PaletaComandos` (Ctrl/⌘ + K), `DialogoAtajos` (Shift + ?)
  - 19 rutas creadas bajo `/_panel` + `EnConstruccion` como marcador de fases siguientes
- [x] **Fase 4 — Autenticación** COMPLETA
  - `src/routes/login.tsx`: panel institucional partido, credenciales + verificación en dos pasos (código 482913),
    estados de carga, avisos con sonner y modo oscuro
  - Guarda de sesión en `_panel.tsx`: sin sesión activa redirige a `/login`
- [x] **Fase 5 — Panel de Control** COMPLETA
  - `src/routes/_panel.index.tsx`: 4 KPIs animados con sparkline y variación
  - `src/components/panel/`: `TarjetaGrafica`, `GraficaProduccion` (área apilada 12 meses),
    `DonaExpedientes` (por estado, con leyenda), `BarrasTipoTramite`, `BarrasAnalista`,
    `LineaEtapas` (tiempo por estación), `MapaCalorDepartamentos` (18 departamentos),
    `TablaTramitesCriticos` (SLA) y `ActividadReciente` (bitácora)
- [x] **Fase 6 — Afiliados y Expedientes** COMPLETA
  - Afiliados: listado con filtros persistentes, orden, paginación, vista tabla/tarjetas
    (`BarraFiltrosAfiliados`, `TablaAfiliados`, `TarjetasAfiliados`), wizard de alta en 4 pasos
    (`DialogoAltaAfiliado`) y ficha 360 con 8 pestañas (`PestanasAfiliado`)
  - Expedientes: listado con búsqueda, estado y sede (`TablaExpedientes`) y visor de 3 columnas
    (`IndiceDocumentos`, `VisorDocumento` con zoom/rotación/teclado sobre `HojaDocumento` en SVG,
    `PanelDocumento` con metadatos, anotaciones, historial y texto OCR)
  - Comunes nuevos: `Paginacion`, `ListaDatos`, `useMontado`
- [x] **Fase 7 — Trámites y Ventanilla** COMPLETA
  - Trámites: `BarraFiltrosTramites` (búsqueda, estado, tipo, prioridad, vista persistente),
    `TableroKanban` de 6 columnas con arrastre real que registra historial y bitácora,
    `TablaTramites` con paginación, `TarjetaTramite`, `IndicadorSla`, `DialogoNuevoTramite` (5 pasos)
  - Detalle `/tramites/$id` con 4 pestañas: general, requisitos editables (`RequisitosTramite`),
    hoja de ruta (`LineaTiempoTramite`) y `PanelResolucion` (aprobar, denegar, notificar, cerrar)
  - Catálogo `/tramites/catalogo`: 12 servicios con plazo legal y carga en curso
  - Ventanilla: `PanelTurnos` (llamado y fila), `PanelCitas` (agenda del día) y `PanelRecepcion`
    con acuse imprimible y código de verificación (`QrCode`)
- [x] **Fase 8 — Digitalización, Calidad, Archivo y Trazabilidad** COMPLETA
  - Digitalización: listado con KPIs y filtros (`TarjetaLote`), detalle `/digitalizacion/$id` con `HojaRuta` de 8 estaciones y avance de estación
  - Calidad: cola de revisión con lista de verificación de 5 criterios (`PanelRevision`), aprobación y observación con bitácora
  - Archivo: inventario de cajas con ocupación (`TarjetaCaja`, `DialogoNuevaCaja`) y préstamos con alta y devolución (`TablaPrestamos`, `DialogoNuevoPrestamo`)
  - Trazabilidad: buscador de expedientes con ubicación física, recorrido por estaciones, préstamos y bitácora

- [x] **Fase 9 — Búsqueda, Reportes y Auditoría** COMPLETA
  - Búsqueda avanzada: consulta transversal de afiliados, expedientes y trámites con ámbitos y sugerencias
  - Reportes: 6 consolidados con participación porcentual, exportación CSV, impresión y gráfica de producción
  - Auditoría: bitácora con filtros (acción, módulo, resultado), paginación, mapa de calor 7×24 y panel de detalle con comparación antes/después
- [ ] **Fase 10 — Administración, Portal y pulido final**
- [x] **Fase 10 — Administración y Portal del afiliado** COMPLETA
  - `/admin/usuarios`: KPIs de cuentas, filtros por rol y sede, `TablaUsuarios` (cambio de rol, doble factor, bloqueo/habilitación con bitácora), `DialogoNuevoUsuario` y `MatrizPermisos` (9 roles × 12 módulos, `src/data/permisos.ts`)
  - `/admin/catalogos`: catálogos maestros en 5 pestañas (trámites y causales, estaciones con tiempo estándar, tipos documentales y parentescos, territorio 18 departamentos, sedes/instituciones/cargos)
  - `/portal`: consulta pública por número de solicitud e identidad, con estado, SLA, requisitos, hoja de ruta, identidad enmascarada y código de verificación
  - Store: `crearUsuario`, `cambiarEstadoUsuario`, `cambiarRolUsuario`, `alternarMfa`
