# Siged: Gestión Digital

═══ INICIO DEL PROMPT ═══

# 🎯 MISIÓN

Vas a construir **SIGED — Sistema Integral de Gestión de Expedientes Digitales**, el frontend completo, funcional y de nivel producción de una plataforma institucional de gestión documental, expediente digital y trazabilidad de trámites para **INPREMA** (Instituto Nacional de Previsión del Magisterio — Honduras).

Este frontend se usará para **presentar la propuesta ante las autoridades de INPREMA**. Debe verse como un producto real ya terminado: elegante, sobrio, institucional, denso en información pero impecablemente ordenado. Nada de placeholders, nada de "Lorem ipsum", nada de pantallas vacías. Cada pantalla debe tener datos realistas y comportamiento real.

**Nivel de referencia visual:** Linear, Vercel Dashboard, Stripe Dashboard, Notion — pero con gravedad institucional de gobierno. Sobrio, no juguetón.

---

# ⚙️ PROTOCOLO DE EJECUCIÓN — LEE ESTO ANTES DE ESCRIBIR CÓDIGO

Estas reglas mandan sobre cualquier otra consideración:

1. **NO hagas preguntas.** Todo lo que necesitas está en este documento. Si algo no está especificado, toma la decisión más profesional y sigue.
2. **NO uses backend, NO conectes Supabase, NO pidas API keys.** Todo es frontend con datos simulados en memoria. El sistema debe sentirse vivo sin servidor.
3. **Construye en 10 FASES, en el orden indicado al final de este documento.** No saltes fases. No adelantes trabajo de fases posteriores.
4. **ENCADENA LAS FASES SIN DETENERTE.** Al terminar una fase, actualiza `/BUILD_STATUS.md` marcándola `[x] COMPLETA` con los archivos creados, escribe una línea de avance en el chat (`▸ Fase N completa — iniciando Fase N+1`) y **arranca inmediatamente la siguiente sin pedir permiso ni esperar respuesta.** No preguntes "¿continúo?". No ofrezcas opciones. No resumas lo que harás: hazlo.
5. **Únicos dos puntos de control donde SÍ te detienes:** al terminar la **Fase 2** y al terminar la **Fase 5**. Ahí escribes `✅ PUNTO DE CONTROL — Fase N completa. Escribe CONTINUAR.` y esperas. En ninguna otra fase te detienes.
6. **Si te quedas sin espacio a mitad de una fase**, termina el sub-bloque en curso, deja la app **compilando sin errores**, anota en `/BUILD_STATUS.md` el detalle exacto de lo pendiente (archivos y sub-bloques) y di: `⏸️ PAUSA EN FASE N — pendiente: [lista]. Escribe CONTINUAR.` Esta pausa es por necesidad, no por protocolo: no la uses para descansar ni para pedir confirmación.
7. **La aplicación debe compilar y ser navegable al final de CADA fase.** Nunca dejes imports rotos ni rutas muertas.
8. **Crea `/BUILD_STATUS.md` como PRIMER archivo del proyecto**, con las 10 fases listadas y todas sin marcar. Es tu memoria: si una sesión se corta, ese archivo debe bastar para que retomes exactamente donde ibas.

---

# 🧱 STACK Y REGLAS TÉCNICAS OBLIGATORIAS

- **React 18 + TypeScript + Vite**
- **Tailwind CSS** + **shadcn/ui** (usa los componentes de shadcn siempre que exista uno; no reinventes)
- **react-router-dom v6** con rutas anidadas y layouts
- **lucide-react** para todos los iconos (nunca emojis en la UI)
- **recharts** para todas las gráficas
- **sonner** para toasts
- **date-fns** con `locale: es` para todas las fechas
- **zustand** para el estado global (sesión, notificaciones, filtros persistentes, tema)
- **react-hook-form + zod** para todos los formularios con validación

### Reglas de calidad de código (obligatorias)

- **Ningún archivo mayor a 250 líneas.** Divide en componentes pequeños dentro de `src/components/<modulo>/`.
- **Prohibido usar colores directos de Tailwind en los componentes** (`bg-white`, `text-black`, `bg-blue-500`, `text-gray-600`...). **Todo** color debe salir de tokens semánticos definidos en `index.css` y mapeados en `tailwind.config.ts`: `bg-background`, `text-foreground`, `bg-card`, `text-muted-foreground`, `bg-primary`, `border-border`, etc. Esto es innegociable: es lo que garantiza que el modo oscuro funcione perfecto.
- Crea **variantes propias de shadcn** (en `button.tsx`, `badge.tsx`) en lugar de sobreescribir con clases sueltas.
- Todo texto de la interfaz en **español de Honduras**, formal e institucional.
- Formato de moneda: **Lempiras** → `L 12,450.00`. Formato de fecha: `12 ago 2026` y `12/08/2026 14:35`.
- Identidad hondureña: número de identidad con formato `0801-1985-01234`.

---

# 🎨 SISTEMA DE DISEÑO (implementar EXACTO en Fase 1)

## Tipografía
- Títulos y números grandes: **Sora** (600/700)
- Interfaz y cuerpo: **Inter** (400/500/600)
- Datos tabulares y códigos: **JetBrains Mono**
- Carga las tres desde Google Fonts en `index.html`. Aplica `font-variant-numeric: tabular-nums` a todas las celdas numéricas y métricas.

## Tokens de color — escribe esto literal en `index.css`

```css
:root {
  --background: 210 40% 98%;
  --foreground: 215 32% 14%;

  --card: 0 0% 100%;
  --card-foreground: 215 32% 14%;
  --popover: 0 0% 100%;
  --popover-foreground: 215 32% 14%;

  --primary: 213 72% 24%;            /* azul institucional profundo */
  --primary-foreground: 210 40% 98%;
  --primary-hover: 213 72% 19%;
  --primary-soft: 213 60% 95%;

  --secondary: 214 28% 94%;
  --secondary-foreground: 215 32% 20%;

  --accent: 38 88% 48%;              /* dorado institucional */
  --accent-foreground: 30 45% 12%;
  --accent-soft: 38 88% 95%;

  --muted: 214 25% 95%;
  --muted-foreground: 215 16% 46%;

  --success: 152 56% 34%;
  --success-foreground: 152 60% 97%;
  --success-soft: 152 45% 94%;

  --warning: 32 92% 46%;
  --warning-foreground: 32 90% 97%;
  --warning-soft: 32 92% 94%;

  --destructive: 0 68% 45%;
  --destructive-foreground: 0 0% 98%;
  --destructive-soft: 0 70% 96%;

  --info: 201 82% 42%;
  --info-foreground: 201 80% 97%;
  --info-soft: 201 80% 95%;

  --border: 214 24% 89%;
  --input: 214 24% 89%;
  --ring: 213 72% 34%;

  --sidebar-background: 215 40% 12%;
  --sidebar-foreground: 214 24% 78%;
  --sidebar-accent: 213 60% 20%;
  --sidebar-accent-foreground: 0 0% 100%;
  --sidebar-border: 215 34% 18%;

  --radius: 0.625rem;

  --shadow-sm: 0 1px 2px 0 hsl(215 32% 14% / 0.05);
  --shadow-md: 0 2px 8px -1px hsl(215 32% 14% / 0.08), 0 1px 3px -1px hsl(215 32% 14% / 0.06);
  --shadow-lg: 0 12px 32px -8px hsl(215 32% 14% / 0.14);
}

.dark {
  --background: 217 33% 8%;
  --foreground: 213 28% 92%;
  --card: 217 30% 11%;
  --card-foreground: 213 28% 92%;
  --popover: 217 30% 11%;
  --popover-foreground: 213 28% 92%;
  --primary: 211 84% 62%;
  --primary-foreground: 217 40% 10%;
  --primary-hover: 211 84% 68%;
  --primary-soft: 213 45% 18%;
  --secondary: 217 26% 16%;
  --secondary-foreground: 213 28% 92%;
  --accent: 38 84% 58%;
  --accent-foreground: 30 45% 10%;
  --accent-soft: 38 40% 18%;
  --muted: 217 26% 16%;
  --muted-foreground: 215 18% 62%;
  --success: 152 50% 46%;
  --success-soft: 152 35% 16%;
  --warning: 32 84% 56%;
  --warning-soft: 32 40% 18%;
  --destructive: 0 62% 55%;
  --destructive-soft: 0 40% 18%;
  --info: 201 76% 56%;
  --info-soft: 201 40% 18%;
  --border: 217 24% 20%;
  --input: 217 24% 20%;
  --ring: 211 84% 62%;
  --sidebar-background: 217 36% 6%;
  --sidebar-foreground: 214 20% 72%;
  --sidebar-accent: 213 50% 16%;
  --sidebar-accent-foreground: 0 0% 100%;
  --sidebar-border: 217 28% 14%;
}
```

Mapea **todos** estos tokens en `tailwind.config.ts` (incluidos `success`, `warning`, `info`, `accent-soft`, `primary-soft`, las sombras y `sidebar-*`) y activa `darkMode: ["class"]`.

## Principios visuales
- Densidad **cómoda pero informativa**: filas de tabla de 44px, padding de tarjeta 20–24px, gap base 16px.
- Bordes de 1px con `border-border`; sombras muy sutiles; nada de neomorfismo ni gradientes chillones.
- Un único gradiente permitido, discreto, para el header del login y las tarjetas KPI del dashboard: `linear-gradient(135deg, hsl(var(--primary)), hsl(213 72% 32%))`.
- Estados siempre por color semántico + icono + texto (nunca solo color, por accesibilidad).
- Transiciones de 150–200ms `ease-out`. Skeletons, no spinners, para carga de contenido.
- Cada página tiene: breadcrumb → título H1 → descripción corta → barra de acciones → contenido.

---

# 🧩 SHELL DE LA APLICACIÓN

**Sidebar fija a la izquierda (264px, colapsable a 68px, fondo `sidebar-background`):**
- Cabecera con el escudo/marca: bloque cuadrado con las iniciales **IJ** sobre `accent`, al lado "SIGED" en Sora 600 y debajo "INPREMA" en 11px `sidebar-foreground/70`.
- Navegación agrupada con títulos de sección en 10px mayúsculas espaciadas:
  - **PRINCIPAL**: Panel de Control, Búsqueda Global
  - **GESTIÓN**: Afiliados, Expedientes, Trámites, Ventanilla
  - **ARCHIVO**: Digitalización, Control de Calidad, Archivo Físico, Trazabilidad
  - **ANÁLISIS**: Reportes, Auditoría
  - **SISTEMA**: Administración, Configuración
- Ítems con icono + etiqueta + contador (badge) donde aplique. Estado activo: fondo `sidebar-accent`, barra de 3px en `accent` a la izquierda, texto blanco.
- Los grupos con subrutas se expanden en acordeón.
- Al pie: tarjeta de usuario con avatar, nombre, rol y menú (Perfil, Cambiar rol —demo—, Cerrar sesión).

**Topbar (h-64px, fondo `card`, borde inferior):**
- Botón de colapsar sidebar · Breadcrumbs dinámicos.
- **Buscador global** al centro (máx 520px) con `⌘K`/`Ctrl+K` que abre un **Command Palette** (shadcn `Command`) con resultados agrupados: Afiliados, Expedientes, Trámites, Acciones rápidas, Ir a…
- A la derecha: selector de sede (Tegucigalpa / San Pedro Sula / La Ceiba), campana de notificaciones con popover (lista con 6 notificaciones, marcadas leídas/no leídas), toggle de tema claro/oscuro, avatar.

**Móvil:** sidebar como Sheet lateral; topbar compacta; tablas se transforman en tarjetas apiladas.

---

# 🗺️ MAPA COMPLETO DE RUTAS

| Ruta | Pantalla |
|---|---|
| `/login` | Inicio de sesión |
| `/login/verificacion` | Verificación en dos pasos (OTP 6 dígitos) |
| `/recuperar` | Recuperar contraseña |
| `/` | Panel de Control (dashboard) |
| `/busqueda` | Búsqueda avanzada global |
| `/afiliados` | Listado de afiliados |
| `/afiliados/nuevo` | Alta de afiliado (wizard 4 pasos) |
| `/afiliados/:id` | Ficha 360 del afiliado (8 pestañas) |
| `/expedientes` | Listado de expedientes digitales |
| `/expedientes/:id` | Visor de expediente |
| `/tramites` | Bandeja de trámites (Kanban + Tabla) |
| `/tramites/nuevo` | Nuevo trámite (wizard 5 pasos) |
| `/tramites/:id` | Detalle de trámite + línea de tiempo |
| `/tramites/catalogo` | Catálogo y configurador de trámites |
| `/ventanilla/turnos` | Gestión de turnos y fila de atención |
| `/ventanilla/citas` | Agenda de citas |
| `/ventanilla/recepcion` | Recepción de documentos con acuse |
| `/digitalizacion` | Estación de digitalización / captura masiva |
| `/digitalizacion/historial` | Historial de cargas |
| `/calidad` | Cola de control de calidad |
| `/calidad/:id` | Revisión de calidad de un expediente |
| `/archivo/inventario` | Inventario físico (sedes → cajas → lotes) |
| `/archivo/cajas` | Gestión de cajas |
| `/archivo/lotes` | Gestión de lotes |
| `/archivo/lotes/:id` | Detalle de lote |
| `/archivo/prestamos` | Préstamo y devolución de expedientes físicos |
| `/trazabilidad` | Hojas de ruta y flujo de procesos |
| `/trazabilidad/:id` | Recorrido detallado de un lote |
| `/reportes` | Centro de reportes |
| `/reportes/constructor` | Constructor visual de reportes |
| `/auditoria` | Bitácora de auditoría |
| `/auditoria/retencion` | Tabla de retención documental |
| `/admin/usuarios` | Usuarios |
| `/admin/roles` | Roles y matriz de permisos |
| `/admin/catalogos` | Catálogos del sistema |
| `/admin/tipos-documentales` | Tipos documentales |
| `/admin/plantillas` | Plantillas de documentos |
| `/admin/parametros` | Parámetros generales |
| `/admin/integraciones` | Integraciones |
| `/admin/salud` | Salud del sistema |
| `/notificaciones` | Centro de notificaciones |
| `/perfil` | Perfil del usuario |
| `/configuracion` | Preferencias |
| `/portal` | **Portal del Afiliado** (layout propio, sin sidebar admin) |
| `/portal/tramites` | Mis trámites |
| `/portal/documentos` | Mis documentos |
| `/portal/perfil` | Mis datos |
| `/verificar/:codigo` | **Página pública** de verificación de documento por QR |
| `*` | 404 institucional |

---

# 🗃️ MODELO DE DATOS (crea estos tipos en `src/types/`)

```ts
type EstadoAfiliado = 'activo' | 'jubilado' | 'pensionado' | 'suspendido' | 'fallecido' | 'retirado';
type EstadoExpediente = 'digitalizado' | 'en_calidad' | 'observado' | 'aprobado' | 'archivado' | 'prestado';
type EstadoTramite = 'recibido' | 'en_revision' | 'subsanacion' | 'en_dictamen' | 'aprobado' | 'rechazado' | 'notificado' | 'cerrado';
type Prioridad = 'baja' | 'normal' | 'alta' | 'urgente';

interface Afiliado {
  id: string;                 // "AFI-2024-00187"
  identidad: string;          // "0801-1985-01234"
  nombres: string; apellidos: string;
  fechaNacimiento: string; sexo: 'M' | 'F';
  estado: EstadoAfiliado;
  institucion: string;        // dependencia del Poder Ejecutivo
  cargo: string;
  fechaIngreso: string; añosServicio: number;
  salarioBase: number; aportacionMensual: number; totalAportado: number;
  departamento: string; municipio: string; direccion: string;
  telefono: string; correo: string;
  foto?: string;
  beneficiarios: Beneficiario[];
  expedienteId?: string;
  completitudExpediente: number; // 0-100
}

interface Beneficiario { id: string; nombre: string; identidad: string; parentesco: string; porcentaje: number; }

interface Expediente {
  id: string;                 // "EXP-2026-004182"
  afiliadoId: string; afiliadoNombre: string;
  estado: EstadoExpediente;
  totalFolios: number; totalDocumentos: number;
  ubicacionFisica: { sede: string; deposito: string; estante: string; caja: string; lote: string; };
  fechaDigitalizacion: string; digitalizadoPor: string;
  fechaRevision?: string; revisadoPor?: string;
  documentos: Documento[];
  completitud: number; observaciones: number;
  tamanoMB: number;
}

interface Documento {
  id: string; nombre: string; tipoDocumental: string;
  folios: number; paginaInicio: number;
  formato: 'PDF' | 'JPG' | 'TIFF' | 'PNG';
  tamanoKB: number; fechaCarga: string; cargadoPor: string;
  ocr: boolean; calidadDPI: number; version: number;
  estado: 'vigente' | 'reemplazado' | 'observado';
  textoOCR?: string;
}

interface Tramite {
  id: string;                 // "TRM-2026-01043"
  tipo: string;               // ver catálogo
  afiliadoId: string; afiliadoNombre: string; afiliadoIdentidad: string;
  estado: EstadoTramite; prioridad: Prioridad;
  fechaRecepcion: string; fechaLimite: string; diasTranscurridos: number;
  slaPorcentaje: number;      // 0-120, >100 = vencido
  etapaActual: string; responsable: string; sede: string;
  montoEstimado?: number;
  requisitos: { nombre: string; obligatorio: boolean; entregado: boolean; observacion?: string }[];
  historial: EventoTramite[];
}

interface EventoTramite {
  fecha: string; etapa: string; accion: string; usuario: string; rol: string;
  comentario?: string; duracionHoras?: number;
  resultado: 'completado' | 'en_curso' | 'pendiente' | 'rechazado';
}

interface Lote {
  id: string;                 // "LOT-2026-0142"
  cajaId: string; sede: string; departamento: string; municipio: string;
  fichasRequeridas: number; fichasDigitalizadas: number;
  estado: 'abierto' | 'en_proceso' | 'en_calidad' | 'cerrado';
  fechaCreacion: string; creadoPor: string; observaciones: string;
  pasos: PasoRuta[];
}

interface PasoRuta {
  estacion: string; responsable: string;
  fechaInicio: string; fechaFin?: string; duracionHoras?: number;
  estado: 'completado' | 'en_curso' | 'pendiente';
  observaciones?: string;
}

interface Caja { id: string; sede: string; deposito: string; estante: string; nivel: string; capacidad: number; ocupacion: number; estado: 'disponible'|'llena'|'sellada'; codigoQR: string; }

interface EventoAuditoria {
  id: string; fecha: string; usuario: string; rol: string;
  accion: 'consulta'|'creacion'|'modificacion'|'eliminacion'|'descarga'|'impresion'|'acceso'|'firma';
  modulo: string; entidad: string; entidadId: string;
  ip: string; dispositivo: string; resultado: 'exitoso'|'denegado';
  detalle: string;
}

interface Usuario {
  id: string; nombre: string; identidad: string; correo: string;
  rol: string; sede: string; estado: 'activo'|'inactivo'|'bloqueado';
  ultimoAcceso: string; mfaActivo: boolean; avatar?: string;
}
```

**Catálogo de trámites de INPREMA (usar estos exactamente):**
Jubilación por Edad · Jubilación por Años de Servicio · Pensión por Invalidez · Pensión por Sobrevivencia · Devolución de Aportaciones · Préstamo Personal · Préstamo Hipotecario · Auxilio Fúnebre · Constancia de Afiliación · Constancia de No Cotización · Actualización de Beneficiarios · Reintegro al Sistema

**Roles del sistema:** Administrador del Sistema · Jefe de Archivo · Digitalizador · Analista de Calidad · Analista de Trámites · Oficial de Ventanilla · Auditor Interno · Director Ejecutivo · Consulta

**Departamentos de Honduras (18):** Atlántida, Choluteca, Colón, Comayagua, Copán, Cortés, El Paraíso, Francisco Morazán, Gracias a Dios, Intibucá, Islas de la Bahía, La Paz, Lempira, Ocotepeque, Olancho, Santa Bárbara, Valle, Yoro.

**Estaciones de la hoja de ruta:** Recepción · Depuración · Foliado · Digitalización · Indexación · Control de Calidad · Validación · Archivo Final.

---

# 📦 DATOS SIMULADOS (Fase 2 — `src/data/`)

Genera datos **determinísticos y realistas** (nada de `Math.random` en render; genera arreglos estáticos o con semilla fija):

- **80 afiliados** con nombres hondureños reales-plausibles (Ej: María Elena Zelaya Cruz, José Ramón Mejía Andino, Karla Patricia Discua Fonseca…), identidades coherentes con el departamento, centros de trabajo del sistema educativo (Secretaría de Educación, Dirección Departamental de Educación, Instituto Central Vicente Cáceres, Escuela Normal Mixta Pedro Nufio, UPNFM, INPREMA, etc.) y cargos del magisterio (Docente de Educación Básica, Docente de Educación Media, Director(a) de Centro Educativo, Supervisor(a) Escolar…), salarios entre L 12,000 y L 78,000, años de servicio 3–38.
- **120 expedientes** con entre 4 y 22 documentos cada uno.
- **95 trámites** repartidos entre todos los estados, con SLA variados (unos 12 en rojo/vencidos, unos 20 en ámbar).
- **40 cajas**, **28 lotes** con pasos de ruta en distintas etapas.
- **12 usuarios** cubriendo todos los roles.
- **250 eventos de auditoría** de los últimos 30 días.
- **Series temporales de 12 meses** para las gráficas del dashboard.
- **Textos OCR simulados** (2–3 párrafos plausibles) en algunos documentos, para que la búsqueda full‑text muestre coincidencias resaltadas.

Todo el estado vive en stores de zustand con acciones reales: crear, editar, aprobar, rechazar, mover de etapa, subir documento, etc. **Las acciones deben modificar el estado y reflejarse inmediatamente en la UI** con toast de confirmación. La demo debe soportar que alguien mueva un trámite de etapa y lo vea reflejado en el dashboard.

---

# 🖥️ ESPECIFICACIÓN PANTALLA POR PANTALLA

## 1. Login (`/login`)
Pantalla dividida 50/50. Izquierda: panel con gradiente institucional, escudo IJ grande, "SIGED", tagline *"Sistema Integral de Gestión de Expedientes Digitales"*, y tres bullets con iconos (Trazabilidad total · Seguridad certificada · Disponibilidad 24/7). Abajo pie legal "INPREMA · República de Honduras · v2.0". Derecha: tarjeta centrada con campos Usuario e Identidad/Contraseña, checkbox "Recordar equipo", enlace de recuperación, botón grande, y separador con "Acceso institucional" (botón con icono de escudo). Nota discreta: *"Demo: cualquier credencial funciona"*. Al enviar → estado de carga 900ms → navega a `/login/verificacion`.

## 2. Verificación en dos pasos (`/login/verificacion`)
6 inputs OTP (usa `InputOTP` de shadcn), avance automático, temporizador de reenvío de 60s, "Enviamos un código al correo j••••@inprema.gob.hn". Cualquier código de 6 dígitos entra al sistema.

## 3. Panel de Control (`/`)
El escaparate de la demo. Debe impresionar.
- Saludo contextual: "Buenos días, Ing. Rodríguez" + fecha larga en español + badge de sede.
- **Fila de 4 KPIs** con gradiente sutil, icono en cuadro translúcido, valor grande en Sora, variación vs. mes anterior con flecha y color semántico, y **sparkline** de 12 puntos al fondo:
  Expedientes digitalizados (24,187 · +12.4%) · Trámites en proceso (342 · −5.1%) · Tiempo promedio de resolución (8.4 días · −1.2 d) · Cumplimiento de SLA (94.2% · +2.8%).
- **Gráfico principal (2/3):** área apilada de 12 meses "Producción documental" (Digitalizados / Validados / Archivados) con tooltip personalizado y selector de rango (6m / 12m / 24m).
- **Panel lateral (1/3):** dona "Trámites por estado" con leyenda a la derecha con valores y porcentajes.
- **Segunda fila:** barras horizontales "Trámites por tipo (Top 8)" · barras verticales "Productividad por analista" · línea "Tiempo promedio por etapa".
- **Tabla "Trámites críticos"**: 8 filas con afiliado, tipo, días transcurridos, barra de SLA con color, responsable y acción rápida.
- **Panel de actividad reciente**: timeline vertical con 8 eventos, avatar, acción, entidad y tiempo relativo ("hace 12 min").
- **Mapa de calor por departamento**: cuadrícula de 18 tarjetas (una por departamento) coloreadas por volumen de expedientes, con tooltip.
- Todos los gráficos usan la paleta semántica, grid discreta, sin bordes de eje pesados, y animación de entrada.

## 4. Afiliados (`/afiliados`)
- Barra de filtros: buscador, estado, institución, departamento, rango de años de servicio (slider), botón "Más filtros" (sheet lateral con 6 filtros más), chips de filtros activos con "Limpiar todo".
- **Tabla densa** con: avatar+nombre (con identidad debajo en mono), estado (badge semántico), institución, cargo, años de servicio, total aportado (alineado a la derecha), completitud de expediente (barra de progreso + %), y menú de acciones (Ver ficha, Ver expediente, Nuevo trámite, Exportar).
- Selección múltiple con checkbox → barra flotante de acciones masivas.
- Ordenamiento por columna, paginación (25/50/100), contador "Mostrando 1–25 de 80".
- Toggle Tabla / Tarjetas.
- Botón primario "Nuevo Afiliado" y secundario "Exportar" (dropdown Excel/PDF/CSV → toast de confirmación).
- Skeleton de tabla al cargar (simula 600ms).

## 5. Ficha 360 del Afiliado (`/afiliados/:id`)
- **Cabecera:** avatar 80px, nombre grande, identidad en mono, badges (estado, institución, sede), y a la derecha 4 mini-métricas (Años de servicio, Total aportado, Aportación mensual, Trámites activos). Botones: Editar, Generar constancia, Nuevo trámite, menú "⋯".
- **8 pestañas:** Resumen · Datos Personales · Historial Laboral · Aportaciones · Beneficiarios · Expediente Digital · Trámites · Bitácora.
  - *Resumen*: tarjetas de datos clave + gráfico de aportaciones de 12 meses + checklist de completitud documental.
  - *Historial Laboral*: timeline con instituciones, cargos, periodos y salarios.
  - *Aportaciones*: tabla por año/mes con totales y gráfico acumulado.
  - *Beneficiarios*: tarjetas con parentesco y porcentaje (suma debe dar 100%, muéstralo validado con badge).
  - *Expediente Digital*: cuadrícula de miniaturas de documentos + acceso al visor.
  - *Trámites*: timeline de trámites del afiliado con estado.
  - *Bitácora*: eventos de auditoría de este afiliado.

## 6. Expedientes (`/expedientes`) y Visor (`/expedientes/:id`)
**Listado:** filtros por estado, sede, caja, rango de fechas, digitalizador; tabla con código en mono, afiliado, folios, documentos, ubicación física (breadcrumb compacto Sede › Estante › Caja › Lote), estado y completitud.

**Visor — la pantalla técnica más impresionante. Tres columnas:**
- **Izquierda (240px):** índice documental en árbol, agrupado por tipo documental, con contador de folios; miniaturas verticales navegables; indicador de documento observado en rojo.
- **Centro:** área del documento con fondo `muted`, "página" en blanco con sombra que simula el escaneo (usa un placeholder de documento generado con CSS/SVG: encabezado, líneas de texto, sello y firma — que se vea como un documento real, no una caja gris). Barra de herramientas superior flotante: zoom −/+/ajustar/100%, rotar izquierda/derecha, página anterior/siguiente con "Folio 12 de 87", pantalla completa, comparar, descargar, imprimir, anotar. Soporte de teclado: ←/→ páginas, +/− zoom, F pantalla completa.
- **Derecha (320px):** pestañas *Metadatos* (tipo documental, folios, fecha, cargado por, DPI, formato, tamaño, versión, hash) · *Anotaciones* (lista de notas con autor y fecha + campo para agregar) · *Historial* (versiones y eventos) · *OCR* (texto extraído con buscador que resalta coincidencias).
- Barra inferior con el estado del expediente y botones Aprobar / Observar / Solicitar reproceso.

## 7. Trámites (`/tramites`)
**Doble vista con toggle:**
- **Kanban** con 6 columnas (Recibido, En revisión, Subsanación, En dictamen, Aprobado, Notificado). Tarjetas arrastrables (drag & drop funcional) con: código en mono, tipo de trámite, afiliado, avatar del responsable, badge de prioridad, barra de SLA, contador de requisitos "8/10", y días transcurridos. Cabecera de columna con contador y monto total. Al soltar una tarjeta: actualiza el estado, registra el evento en el historial y muestra toast.
- **Tabla** con las mismas columnas + filtros avanzados.
- Panel superior con 5 mini-KPIs de la bandeja.
- Semáforo de SLA: verde <70%, ámbar 70–99%, rojo ≥100% con icono de alerta.

## 8. Detalle de Trámite (`/tramites/:id`)
- Cabecera con código, tipo, afiliado (enlace a su ficha), estado y prioridad.
- **Línea de tiempo vertical** protagonista: cada evento con icono en círculo de color, etapa, acción, usuario+rol, fecha/hora, duración de la etapa y comentario. Etapa actual pulsando suavemente; etapas futuras en gris punteado.
- **Panel de requisitos:** checklist con estado por documento (entregado/pendiente/observado), botón para adjuntar, y barra de completitud global.
- **Panel de resolución:** editor de dictamen (textarea con plantilla precargada), selector de resultado, y botones Aprobar / Rechazar / Solicitar subsanación / Derivar (con diálogo de confirmación y selector de responsable).
- **Panel lateral:** datos del afiliado, monto estimado, SLA con anillo de progreso, documentos generados (con botón de firma electrónica), y comentarios internos tipo hilo.

## 9. Ventanilla
- **Turnos:** pantalla dividida — a la izquierda tarjeta grande del turno en atención (número enorme en Sora 700, tipo de servicio, tiempo de espera), a la derecha fila de espera con tarjetas por turno; botones Llamar siguiente / Rellamar / Finalizar / Ausente; y 4 métricas (En espera, Atendidos hoy, Tiempo promedio de espera, Ventanillas activas).
- **Citas:** calendario semanal con bloques horarios y citas de colores por tipo de trámite; panel lateral con detalle de la cita seleccionada; botón "Agendar cita" con diálogo.
- **Recepción:** formulario de recepción de documentos con selección de afiliado (combobox con búsqueda), tipo de trámite, checklist de requisitos que se autocompleta según el tipo, zona de carga, y **vista previa del acuse de recibo** con código QR y número correlativo, listo para imprimir.

## 10. Digitalización (`/digitalizacion`)
- Selector de lote y hogar/afiliado destino con validación en vivo (muestra "✓ Lote LOT‑2026‑0142 · 24 de 50 fichas · Departamento: Cortés").
- **Zona de arrastre grande** con estados: reposo, hover activo (borde `accent` punteado y fondo `accent-soft`), y carga.
- **Lista de archivos en carga** con miniatura, nombre, tamaño, barra de progreso animada, velocidad, y estado (validando → OCR → completado / error con causa). Simula progreso real con intervalos.
- **Panel de validación automática** que va marcando: formato admitido, resolución ≥ 200 DPI, detección de páginas en blanco, corrección de sesgo, OCR aplicado, sin duplicados.
- Contador acumulado, botones "Procesar lote" y "Cancelar", y resumen final con estadísticas.
- Panel lateral con las últimas 10 cargas y su resultado.

## 11. Control de Calidad (`/calidad` y `/calidad/:id`)
- **Cola** con tarjetas priorizadas: expediente, afiliado, folios, digitalizador, tiempo en cola, y badge de muestreo ("Muestra aleatoria 10%").
- **Revisión:** visor a la izquierda, checklist de calidad a la derecha (Legibilidad · Orientación correcta · Foliado consecutivo · Sin páginas faltantes · Metadatos completos · Tipo documental correcto · Sin datos sensibles expuestos), cada ítem con Aprobar / Observar y campo de causal. Botones grandes: **Aprobar expediente** / **Devolver a reproceso** con diálogo que exige motivo. Barra de progreso "Documento 4 de 17".

## 12. Archivo Físico
- **Inventario:** navegación jerárquica en 3 paneles (Sede → Depósito/Estante → Cajas) más panel de detalle; visualización tipo "estantería" con cuadrícula de cajas coloreadas por ocupación; buscador por código.
- **Cajas:** tabla + diálogo de creación (sede, depósito, estante, nivel, capacidad) que genera **código QR visual** (dibújalo con SVG, patrón determinístico) y vista previa de la **carátula imprimible** con escudo, institución, código, contenido y fecha.
- **Lotes:** tabla con estado, avance (barra), departamento/municipio, y detalle con listado de expedientes.
- **Préstamos:** registro de salida y devolución de expedientes físicos, con solicitante, motivo, fecha compromiso, badge de vencidos en rojo, y botón de devolución.

## 13. Trazabilidad (`/trazabilidad`)
- **Diagrama horizontal del flujo de 8 estaciones**: nodos conectados con flechas, cada nodo con nombre, cantidad de lotes en esa estación, tiempo promedio, y color por congestión. Es el gráfico "wow" del módulo.
- Tabla de lotes con etapa actual y tiempo acumulado.
- **Detalle:** línea de tiempo horizontal del recorrido del lote con las 8 estaciones, marcando completadas/actual/pendientes, duración por estación vs. tiempo estándar (con desviación en color), responsable y observaciones. Gráfico de barras comparando tiempo real vs. estándar.

## 14. Búsqueda Avanzada (`/busqueda`)
- Buscador grande protagonista con sugerencias.
- **Facetas laterales** con contadores: Tipo de entidad, Tipo documental, Estado, Sede, Departamento, Rango de fechas, Usuario.
- Resultados agrupados por tipo con **fragmento de texto con la coincidencia resaltada** (`<mark>` con `accent-soft`), ruta de ubicación, y acciones.
- Búsquedas guardadas y búsquedas recientes.
- Contador "1,247 resultados en 0.34 s".

## 15. Reportes
- **Centro:** cuadrícula de tarjetas de reportes predefinidos (12 reportes con icono, nombre, descripción, última ejecución, formato) — Producción mensual, Expedientes por estado, Cumplimiento de SLA, Productividad por usuario, Trámites resueltos, Inventario físico, Documentos observados, Auditoría de accesos, Afiliados por institución, Aportaciones consolidadas, Préstamos vigentes, Expedientes prestados.
- **Constructor:** panel izquierdo con campos disponibles arrastrables por categoría, centro con la configuración (filas, columnas, métricas, filtros, tipo de visualización) y **vista previa en vivo** que cambia entre tabla / barras / líneas / dona, panel derecho con opciones de formato y programación (frecuencia, destinatarios, formato de salida).

## 16. Auditoría
- **Bitácora:** tabla densa con fecha/hora exacta, usuario+rol, acción (badge por tipo con icono), módulo, entidad afectada, IP, dispositivo y resultado. Filtros por rango de fecha/hora, usuario, acción, módulo y resultado. Fila expandible que muestra el detalle JSON del cambio (antes/después). Banner superior: "Registro inmutable · 250 eventos · Última verificación de integridad: hoy 06:00".
- Panel superior con 4 métricas y un gráfico de actividad por hora del día (heatmap de 7×24).
- **Retención documental:** tabla de series documentales con plazos de conservación en archivo de gestión / central / histórico, disposición final (conservación permanente / eliminación / digitalización), y una sección de expurgo con expedientes que cumplen plazo y flujo de autorización.

## 17. Administración
- **Usuarios:** tabla con avatar, rol, sede, MFA (badge), último acceso, estado; diálogo de creación en 2 pasos; acciones de bloquear/restablecer contraseña/forzar MFA.
- **Roles:** lista de roles a la izquierda y **matriz de permisos** a la derecha: filas = módulos (16), columnas = acciones (Ver, Crear, Editar, Eliminar, Aprobar, Exportar), celdas con checkbox. Resumen de "X permisos activos de Y".
- **Catálogos:** navegación por catálogo (Departamentos, Municipios, Instituciones, Cargos, Estaciones, Tipos de trámite, Causales de rechazo, Parentescos) con CRUD en tabla editable.
- **Tipos documentales:** tarjetas con nombre, código, serie, retención, formatos aceptados y si requiere OCR/firma.
- **Plantillas:** listado de plantillas de documentos (constancias, resoluciones, acuses, carátulas) con vista previa y variables disponibles (`{{afiliado.nombre}}`, etc.).
- **Parámetros:** formulario en secciones (General, Seguridad, Digitalización, Notificaciones, SLA por trámite) con switches, selects y sliders.
- **Integraciones:** tarjetas de sistemas externos (RNP, SIAFI/Planilla, Banca, Correo institucional, SMS, Firma electrónica) con estado (conectado/desconectado), última sincronización y botón de prueba de conexión.
- **Salud del sistema:** métricas de disponibilidad, almacenamiento usado (barra), documentos totales, tiempo de respuesta, y una tabla de servicios con semáforo.

## 18. Portal del Afiliado (`/portal/*`)
Layout diferente: header superior horizontal con marca y menú (Inicio · Mis Trámites · Mis Documentos · Mi Perfil), sin sidebar oscura, fondo más claro, tono más cálido y accesible.
- **Inicio:** tarjeta de bienvenida con datos del afiliado, 3 tarjetas de acceso rápido (Solicitar constancia, Iniciar trámite, Ver estado), tarjeta de estado de cuenta con total aportado y aportación mensual, y línea de tiempo del trámite en curso con pasos visuales.
- **Mis Trámites:** tarjetas grandes con barra de progreso por etapas y fecha estimada de resolución.
- **Mis Documentos:** cuadrícula de documentos descargables con icono por formato.
- **Mi Perfil:** datos personales editables y beneficiarios.

## 19. Verificación pública (`/verificar/:codigo`)
Página sin navegación, centrada, fondo claro institucional. Muestra un **sello verde de "DOCUMENTO AUTÉNTICO"** con icono de escudo, el código verificado en mono, y una tarjeta con: tipo de documento, número, afiliado (parcialmente enmascarado), fecha de emisión, funcionario emisor, hash del documento y sello de tiempo. Pie con el escudo de INPREMA y aviso legal.

## 20. 404
Institucional y elegante: número 404 grande en Sora, mensaje, y botones "Volver al panel" y "Reportar problema".

---

# 🔁 COMPONENTES TRANSVERSALES (crear una sola vez y reutilizar)

1. `PageHeader` — breadcrumb, título, descripción, slot de acciones.
2. `DataTable` — genérico con ordenamiento, selección, paginación, densidad, columnas ocultables, estado vacío, skeleton.
3. `StatusBadge` — mapea cualquier estado del sistema a color semántico + icono + etiqueta en español.
4. `SLAIndicator` — barra o anillo con color por umbral.
5. `KpiCard` — icono, etiqueta, valor, variación, sparkline opcional.
6. `EmptyState` — icono grande, título, descripción y acción. Úsalo en TODA lista filtrada sin resultados.
7. `Timeline` — vertical y horizontal.
8. `FilterBar` — buscador + selects + chips de filtros activos.
9. `ConfirmDialog` — para toda acción destructiva, con campo de motivo opcional.
10. `DocumentPreview` — el "documento escaneado" hecho con SVG/CSS.
11. `QrCode` — QR dibujado con SVG determinístico a partir de un string.
12. `AvatarUser` — avatar con iniciales sobre color derivado del nombre.
13. `ExportMenu` — dropdown Excel/PDF/CSV con toast.
14. `HondurasHeatmap` — cuadrícula de los 18 departamentos.

---

# ✨ COMPORTAMIENTO Y DETALLES QUE MARCAN LA DIFERENCIA

- **Todo botón hace algo**: abre un diálogo, cambia estado, navega o muestra un toast descriptivo (nunca un toast genérico: `"Expediente EXP-2026-004182 aprobado y enviado a archivo final"`).
- **Estados de carga simulados** de 400–900 ms con skeletons en cada navegación de lista, para que se sienta real.
- **Persistencia en sesión**: el tema, la sede seleccionada, el estado del sidebar y los filtros se guardan en `localStorage`.
- **Atajos de teclado**: `⌘K` búsqueda, `G+D` dashboard, `G+T` trámites, `G+E` expedientes, `?` muestra un diálogo con todos los atajos.
- **Animaciones de entrada** escalonadas (stagger 40ms) en tarjetas y filas al montar. Usa `animate-in fade-in slide-in-from-bottom-2`.
- **Números animados** (count-up) en los KPIs del dashboard al cargar.
- **Modo oscuro impecable** en las 47 pantallas — revísalo, incluidos gráficos, tablas y el visor.
- **Responsive real** en móvil, tablet y escritorio. Tablas → tarjetas en móvil. Kanban → scroll horizontal.
- **Accesibilidad**: contraste AA, `aria-label` en todos los botones de solo icono, foco visible con `ring`, navegación por teclado en tablas y diálogos, `<th scope>` en tablas.
- **Sin scroll horizontal** en el body en ningún ancho.

---

# 🚧 FASES DE CONSTRUCCIÓN (ejecutar en este orden exacto)

**FASE 1 — Cimientos**
`/BUILD_STATUS.md`, design system completo en `index.css` + `tailwind.config.ts`, fuentes, tipos TS, utilidades de formato (moneda, fecha, identidad), componentes base `StatusBadge`, `PageHeader`, `EmptyState`, `KpiCard`, `AvatarUser`, y toggle de tema funcionando.

**FASE 2 — Datos y estado**
Todos los generadores de datos simulados en `src/data/` y los stores de zustand con sus acciones. Verifica que los datos sean coherentes entre sí (un trámite apunta a un afiliado que existe, etc.).

**FASE 3 — Shell y navegación**
Sidebar, topbar, command palette `⌘K`, notificaciones, rutas completas (todas las 47) con páginas provisionales tituladas, layout del portal, 404. Al terminar, TODA ruta del mapa debe abrir sin error.

**FASE 4 — Autenticación**
Login, verificación OTP, recuperación, guard de rutas, sesión en zustand, menú de usuario y cambio de rol de demostración.

**FASE 5 — Panel de Control**
El dashboard completo con los 7 gráficos, KPIs animados, tabla crítica, actividad reciente y mapa de calor.

**FASE 6 — Afiliados y Expedientes**
Listado de afiliados, wizard de alta, ficha 360 con las 8 pestañas, listado de expedientes y el **visor completo de 3 columnas**.

**FASE 7 — Trámites y Ventanilla**
Kanban con drag & drop, tabla, wizard de nuevo trámite, detalle con línea de tiempo y resolución, catálogo de trámites, turnos, citas y recepción con acuse.

**FASE 8 — Digitalización, Calidad, Archivo y Trazabilidad**
Estación de captura con simulación de progreso, cola y pantalla de revisión de calidad, inventario/cajas/lotes/préstamos con QR y carátula, y el diagrama de flujo de trazabilidad.

**FASE 9 — Búsqueda, Reportes y Auditoría**
Búsqueda avanzada con facetas y resaltado, centro de reportes, constructor con vista previa en vivo, bitácora con detalle expandible y tabla de retención.

**FASE 10 — Administración, Portal y Pulido final**
Los 7 submódulos de administración, el portal del afiliado, la página pública de verificación, y una **pasada final de pulido**: revisar las 47 rutas en claro y oscuro, en móvil y escritorio; eliminar cualquier estado vacío sin `EmptyState`; verificar que ningún componente use colores directos de Tailwind; confirmar que todos los botones responden.

---

# ✅ CRITERIOS DE ACEPTACIÓN (verifícalos en la Fase 10)

- [ ] Las 47 rutas cargan sin errores de consola.
- [ ] Modo claro y oscuro perfectos en todas las pantallas, incluidos gráficos y el visor.
- [ ] Cero colores directos de Tailwind: todo por token semántico.
- [ ] Ningún archivo supera 250 líneas.
- [ ] Todos los textos en español formal de Honduras; moneda en Lempiras; fechas en español.
- [ ] Cada lista tiene: filtros funcionales, ordenamiento, paginación, skeleton, estado vacío.
- [ ] El drag & drop del Kanban modifica el estado real y queda registrado en el historial del trámite.
- [ ] `⌘K` abre el command palette y sus resultados navegan.
- [ ] Responsive verificado a 375px, 768px y 1440px, sin scroll horizontal.
- [ ] Ninguna pantalla contiene "Lorem ipsum", "TODO", "Coming soon" ni datos obviamente falsos.
- [ ] `/BUILD_STATUS.md` con las 10 fases marcadas como completas.

**Comienza ahora con la FASE 1.**

═══ FIN DEL PROMPT ═══

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/70c49101-b0f0-42bc-ba8f-fea03c66b8bd).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
