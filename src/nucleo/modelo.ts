/**
 * SIGED — modelo de dominio.
 *
 * Cada interfaz de este archivo corresponde a una tabla del modelo relacional
 * objetivo. Los nombres del código están en español (convención del repo); la
 * columna "tabla" documenta el nombre SQL al que se mapea cuando se conecte el
 * backend, para que la migración sea mecánica.
 *
 *   Organizacion            -> organizations
 *   ConfiguracionOrg        -> organization_settings
 *   UnidadOrganizativa      -> org_units
 *   Perfil                  -> profiles
 *   Rol                     -> roles
 *   AsignacionRol           -> user_roles
 *   UbicacionArchivo        -> archive_locations
 *   NodoClasificacion       -> classification_nodes
 *   TipoDocumental          -> document_types
 *   DefinicionCampo         -> metadata_field_definitions
 *   ReglaRetencion          -> retention_rules
 *   TipoExpediente          -> case_types
 *   RequisitoTipoExpediente -> case_type_requirements
 *   Expediente              -> cases
 *   Documento               -> documents
 *   VersionDocumento        -> document_versions
 *   ExpedienteDocumento     -> case_documents
 *   ValorMetadato           -> document_metadata
 *   LoteDigitalizacion      -> ingestion_batches
 *   ExtraccionOCR           -> ocr_extractions
 *   RevisionCalidad         -> quality_reviews
 *   MovimientoFisico        -> physical_movements
 *   Etiqueta                -> tags
 *   EtiquetaDocumento       -> document_tags
 *   Notificacion            -> notifications
 *   BusquedaGuardada        -> saved_searches
 *   EventoAuditoria         -> audit_events
 *
 * Toda entidad de negocio lleva `organizacionId` (== organization_id). Es la
 * columna sobre la que se construyen las políticas RLS y el aislamiento
 * multiinstitucional.
 */

/** Identificador de organización. El aislamiento multiinstitucional cuelga de aquí. */
export type IdOrganizacion = string;

/** Marca temporal ISO-8601. */
export type FechaISO = string;

// ---------------------------------------------------------------------------
// Clasificación de seguridad
// ---------------------------------------------------------------------------

export const CLASIFICACIONES = ["publico", "interno", "confidencial", "reservado"] as const;
export type Clasificacion = (typeof CLASIFICACIONES)[number];

export const ETIQUETA_CLASIFICACION: Record<Clasificacion, string> = {
  publico: "Público",
  interno: "Uso interno",
  confidencial: "Confidencial",
  reservado: "Reservado",
};

/** Orden de sensibilidad. Un usuario ve un documento si su nivel máximo >= el del documento. */
export const NIVEL_CLASIFICACION: Record<Clasificacion, number> = {
  publico: 0,
  interno: 1,
  confidencial: 2,
  reservado: 3,
};

// ---------------------------------------------------------------------------
// Organización y estructura
// ---------------------------------------------------------------------------

export interface Organizacion {
  id: IdOrganizacion;
  nombre: string;
  siglas: string;
  nombreCorto: string;
  pais: string;
  sitioWeb: string;
  dominioCorreo: string;
  activa: boolean;
  creadaEn: FechaISO;
}

/** Ajustes editables desde Configuración. Ningún componente hardcodea branding. */
export interface ConfiguracionOrg {
  organizacionId: IdOrganizacion;
  nombreSistema: string;
  siglasSistema: string;
  descripcionSistema: string;
  monograma: string;
  colorPrimario: string;
  colorAcento: string;
  /** Nomenclatura configurable: cómo llama la institución a cada objeto. */
  nomenclatura: {
    expediente: string;
    expedientePlural: string;
    documento: string;
    documentoPlural: string;
    persona: string;
    unidad: string;
  };
  /** Niveles de ubicación física activos para esta institución. */
  nivelesUbicacion: NivelUbicacion[];
  entornoDemostrativo: boolean;
  iaHabilitada: boolean;
  formatosPermitidos: string[];
  tamanoMaximoMB: number;
}

export interface UnidadOrganizativa {
  id: string;
  organizacionId: IdOrganizacion;
  codigo: string;
  nombre: string;
  padreId?: string | undefined;
  responsable: string;
  activa: boolean;
}

// ---------------------------------------------------------------------------
// Identidad, roles y permisos
// ---------------------------------------------------------------------------

export interface Perfil {
  id: string;
  organizacionId: IdOrganizacion;
  nombre: string;
  correo: string;
  identidad: string;
  unidadId?: string | undefined;
  sede: string;
  estado: "activo" | "inactivo" | "bloqueado";
  mfaActivo: boolean;
  ultimoAcceso: FechaISO;
  avatar?: string | undefined;
}

export const CLAVES_ROL = [
  "superadministrador",
  "admin_institucional",
  "admin_archivo",
  "digitalizador",
  "indexador",
  "control_calidad",
  "jefe_area",
  "consulta",
  "auditor",
] as const;

export type ClaveRol = (typeof CLAVES_ROL)[number];

export interface Rol {
  clave: ClaveRol;
  nombre: string;
  descripcion: string;
  /** Clasificación máxima que el rol puede abrir. */
  clasificacionMaxima: Clasificacion;
  /** El rol solo ve registros de su propia unidad organizativa. */
  limitadoASuUnidad: boolean;
}

export interface AsignacionRol {
  id: string;
  organizacionId: IdOrganizacion;
  perfilId: string;
  rol: ClaveRol;
  unidadId?: string | undefined;
  asignadoEn: FechaISO;
}

// ---------------------------------------------------------------------------
// Archivo físico
// ---------------------------------------------------------------------------

export const NIVELES_UBICACION = [
  "sede",
  "edificio",
  "area",
  "deposito",
  "pasillo",
  "estanteria",
  "modulo",
  "nivel",
  "caja",
  "carpeta",
] as const;

export type NivelUbicacion = (typeof NIVELES_UBICACION)[number];

export const ETIQUETA_NIVEL: Record<NivelUbicacion, string> = {
  sede: "Sede",
  edificio: "Edificio",
  area: "Área / Archivo",
  deposito: "Depósito",
  pasillo: "Pasillo",
  estanteria: "Estantería",
  modulo: "Módulo",
  nivel: "Nivel",
  caja: "Caja",
  carpeta: "Carpeta",
};

export interface UbicacionArchivo {
  id: string;
  organizacionId: IdOrganizacion;
  nivel: NivelUbicacion;
  padreId?: string | undefined;
  codigo: string;
  /** Código jerárquico completo: SC-AC-DA-P03-E07-N04-C00125-F008 */
  codigoCompleto: string;
  nombre: string;
  descripcion?: string | undefined;
  capacidad?: number | undefined;
  estado: "disponible" | "parcial" | "llena" | "sellada" | "fuera_servicio";
  creadaEn: FechaISO;
}

// ---------------------------------------------------------------------------
// Catálogo documental
// ---------------------------------------------------------------------------

export const NIVELES_CLASIFICACION_DOC = [
  "fondo",
  "seccion",
  "serie",
  "subserie",
  "categoria",
] as const;

export type NivelClasificacion = (typeof NIVELES_CLASIFICACION_DOC)[number];

export const ETIQUETA_NIVEL_CLASIFICACION: Record<NivelClasificacion, string> = {
  fondo: "Fondo",
  seccion: "Sección",
  serie: "Serie",
  subserie: "Subserie",
  categoria: "Categoría",
};

export interface NodoClasificacion {
  id: string;
  organizacionId: IdOrganizacion;
  nivel: NivelClasificacion;
  padreId?: string | undefined;
  codigo: string;
  nombre: string;
  descripcion: string;
  unidadId?: string | undefined;
  orden: number;
  activo: boolean;
}

export interface TipoDocumental {
  id: string;
  organizacionId: IdOrganizacion;
  codigo: string;
  nombre: string;
  descripcion: string;
  /** Serie o subserie a la que pertenece por defecto. */
  nodoClasificacionId?: string | undefined;
  clasificacionPorDefecto: Clasificacion;
  activo: boolean;
  orden: number;
}

// ---------------------------------------------------------------------------
// Metadatos configurables
// ---------------------------------------------------------------------------

export const TIPOS_CAMPO = [
  "texto",
  "texto_largo",
  "numero",
  "fecha",
  "fecha_hora",
  "seleccion",
  "seleccion_multiple",
  "booleano",
  "persona",
  "unidad",
  "relacion_expediente",
  "relacion_documento",
] as const;

export type TipoCampo = (typeof TIPOS_CAMPO)[number];

export const ETIQUETA_TIPO_CAMPO: Record<TipoCampo, string> = {
  texto: "Texto",
  texto_largo: "Texto largo",
  numero: "Número",
  fecha: "Fecha",
  fecha_hora: "Fecha y hora",
  seleccion: "Selección",
  seleccion_multiple: "Selección múltiple",
  booleano: "Sí / No",
  persona: "Persona",
  unidad: "Unidad",
  relacion_expediente: "Relación con expediente",
  relacion_documento: "Relación con documento",
};

export interface DefinicionCampo {
  id: string;
  organizacionId: IdOrganizacion;
  /** Tipo documental al que aplica. Vacío = aplica a todos. */
  tipoDocumentalId?: string | undefined;
  clave: string;
  etiqueta: string;
  tipo: TipoCampo;
  requerido: boolean;
  buscable: boolean;
  visible: boolean;
  extraibleIA: boolean;
  valorPorDefecto?: string | undefined;
  opciones: string[];
  ayuda?: string | undefined;
  orden: number;
  activo: boolean;
}

export interface ValorMetadato {
  id: string;
  organizacionId: IdOrganizacion;
  documentoId: string;
  definicionId: string;
  valor: string;
}

// ---------------------------------------------------------------------------
// Retención documental
// ---------------------------------------------------------------------------

export const DISPOSICIONES = ["conservacion_permanente", "eliminacion", "seleccion"] as const;
export type Disposicion = (typeof DISPOSICIONES)[number];

export const ETIQUETA_DISPOSICION: Record<Disposicion, string> = {
  conservacion_permanente: "Conservación permanente",
  eliminacion: "Eliminación",
  seleccion: "Selección documental",
};

export interface ReglaRetencion {
  id: string;
  organizacionId: IdOrganizacion;
  nodoClasificacionId: string;
  anosGestion: number;
  anosCentral: number;
  disposicion: Disposicion;
  transferible: boolean;
  /** Bloqueo legal: ningún proceso puede disponer de lo alcanzado por la regla. */
  bloqueoLegal: boolean;
  motivoBloqueo?: string | undefined;
  notas: string;
  activa: boolean;
}

// ---------------------------------------------------------------------------
// Tipos de expediente y checklist
// ---------------------------------------------------------------------------

export interface TipoExpediente {
  id: string;
  organizacionId: IdOrganizacion;
  codigo: string;
  nombre: string;
  descripcion: string;
  unidadId?: string | undefined;
  clasificacionPorDefecto: Clasificacion;
  nodoClasificacionId?: string | undefined;
  /** Etapas del flujo del expediente, en orden. */
  flujo: string[];
  activo: boolean;
}

export const EXIGENCIAS = ["obligatorio", "opcional", "condicional"] as const;
export type Exigencia = (typeof EXIGENCIAS)[number];

export const ETIQUETA_EXIGENCIA: Record<Exigencia, string> = {
  obligatorio: "Obligatorio",
  opcional: "Opcional",
  condicional: "Condicional",
};

export interface RequisitoTipoExpediente {
  id: string;
  organizacionId: IdOrganizacion;
  tipoExpedienteId: string;
  tipoDocumentalId: string;
  exigencia: Exigencia;
  /** Condición legible que activa un requisito condicional. */
  condicion?: string | undefined;
  orden: number;
}

// ---------------------------------------------------------------------------
// Expedientes
// ---------------------------------------------------------------------------

export const ESTADOS_EXPEDIENTE = [
  "abierto",
  "en_integracion",
  "en_revision",
  "completo",
  "observado",
  "cerrado",
  "transferido",
] as const;

export type EstadoExpediente = (typeof ESTADOS_EXPEDIENTE)[number];

export interface Expediente {
  id: string;
  organizacionId: IdOrganizacion;
  codigo: string;
  tipoExpedienteId: string;
  titulo: string;
  /** Persona o asunto. Los campos de identidad son opcionales por diseño:
   *  un expediente de contrato o proyecto no tiene DNI. */
  asunto: string;
  personaNombre?: string | undefined;
  personaIdentidad?: string | undefined;
  personaRtn?: string | undefined;
  numeroAfiliado?: string | undefined;
  centroTrabajo?: string | undefined;
  unidadId?: string | undefined;
  responsableId?: string | undefined;
  estado: EstadoExpediente;
  clasificacion: Clasificacion;
  ubicacionId?: string | undefined;
  descripcion: string;
  etiquetas: string[];
  fechaApertura: FechaISO;
  fechaCierre?: FechaISO | undefined;
  /** Calculado desde el checklist del tipo. Nunca se escribe a mano. */
  completitud: number;
  creadoPor: string;
  actualizadoEn: FechaISO;
}

// ---------------------------------------------------------------------------
// Documentos
// ---------------------------------------------------------------------------

export const ESTADOS_DOCUMENTO = [
  "cargado",
  "pendiente_indexacion",
  "indexado",
  "pendiente_qc",
  "rechazado",
  "corregido",
  "validado",
  "archivado",
] as const;

export type EstadoDocumento = (typeof ESTADOS_DOCUMENTO)[number];

export interface Documento {
  id: string;
  organizacionId: IdOrganizacion;
  codigo: string;
  titulo: string;
  descripcion: string;
  tipoDocumentalId: string;
  nodoClasificacionId?: string | undefined;
  unidadId?: string | undefined;
  expedienteId?: string | undefined;
  ubicacionId?: string | undefined;
  loteId?: string | undefined;
  estado: EstadoDocumento;
  clasificacion: Clasificacion;
  fechaDocumento: FechaISO;
  fechaDigitalizacion: FechaISO;
  digitalizadorId: string;
  paginas: number;
  formato: "PDF" | "JPG" | "JPEG" | "PNG" | "TIFF";
  tamanoKB: number;
  /** Ruta lógica en el bucket privado. Se sirve siempre con URL firmada. */
  rutaArchivo: string;
  checksum: string;
  versionActual: number;
  textoOCR?: string | undefined;
  observaciones: string;
  etiquetas: string[];
  actualizadoEn: FechaISO;
}

export interface VersionDocumento {
  id: string;
  organizacionId: IdOrganizacion;
  documentoId: string;
  version: number;
  rutaArchivo: string;
  checksum: string;
  tamanoKB: number;
  paginas: number;
  motivo: string;
  observaciones: string;
  creadaPor: string;
  creadaEn: FechaISO;
}

/** Tabla puente: un documento puede pertenecer a más de un expediente. */
export interface ExpedienteDocumento {
  id: string;
  organizacionId: IdOrganizacion;
  expedienteId: string;
  documentoId: string;
  /** Requisito del checklist que este documento satisface, si aplica. */
  requisitoId?: string | undefined;
  agregadoPor: string;
  agregadoEn: FechaISO;
}

// ---------------------------------------------------------------------------
// Digitalización
// ---------------------------------------------------------------------------

export const ESTADOS_LOTE = [
  "recibido",
  "preparacion",
  "digitalizado",
  "pendiente_indexacion",
  "indexado",
  "pendiente_qc",
  "rechazado",
  "corregido",
  "validado",
  "archivado",
] as const;

export type EstadoLote = (typeof ESTADOS_LOTE)[number];

export const PRIORIDADES = ["baja", "normal", "alta", "urgente"] as const;
export type Prioridad = (typeof PRIORIDADES)[number];

export interface LoteDigitalizacion {
  id: string;
  organizacionId: IdOrganizacion;
  codigo: string;
  fecha: FechaISO;
  unidadOrigenId?: string | undefined;
  responsableId: string;
  nodoClasificacionId?: string | undefined;
  ubicacionId?: string | undefined;
  prioridad: Prioridad;
  estado: EstadoLote;
  documentosEsperados: number;
  observaciones: string;
  actualizadoEn: FechaISO;
}

export interface ExtraccionOCR {
  id: string;
  organizacionId: IdOrganizacion;
  documentoId: string;
  motor: string;
  texto: string;
  /** Sugerencias por campo. Nunca se aplican solas: requieren confirmación. */
  sugerencias: SugerenciaOCR[];
  ejecutadaEn: FechaISO;
  estado: "sugerido" | "confirmado" | "descartado";
}

export interface SugerenciaOCR {
  clave: string;
  etiqueta: string;
  valor: string;
  confianza: number;
  sensible: boolean;
}

// ---------------------------------------------------------------------------
// Control de calidad
// ---------------------------------------------------------------------------

export const CRITERIOS_QC = [
  "legibilidad",
  "orientacion",
  "paginas_completas",
  "orden",
  "duplicados",
  "clasificacion",
  "metadatos",
  "expediente",
  "ubicacion",
] as const;

export type CriterioQC = (typeof CRITERIOS_QC)[number];

export const ETIQUETA_CRITERIO: Record<CriterioQC, string> = {
  legibilidad: "Legibilidad",
  orientacion: "Orientación",
  paginas_completas: "Páginas completas",
  orden: "Orden",
  duplicados: "Sin duplicados",
  clasificacion: "Clasificación correcta",
  metadatos: "Metadatos completos",
  expediente: "Asociado a expediente",
  ubicacion: "Ubicación física registrada",
};

export interface RevisionCalidad {
  id: string;
  organizacionId: IdOrganizacion;
  documentoId: string;
  revisorId: string;
  resultado: "aprobado" | "rechazado" | "correccion_solicitada";
  criterios: Record<CriterioQC, boolean>;
  motivo: string;
  revisadaEn: FechaISO;
}

// ---------------------------------------------------------------------------
// Préstamos y movimientos físicos
// ---------------------------------------------------------------------------

export const ESTADOS_MOVIMIENTO = [
  "solicitado",
  "autorizado",
  "entregado",
  "devuelto",
  "vencido",
  "cancelado",
] as const;

export type EstadoMovimiento = (typeof ESTADOS_MOVIMIENTO)[number];

export const TIPOS_OBJETO_PRESTAMO = ["documento", "expediente", "carpeta", "caja"] as const;
export type TipoObjetoPrestamo = (typeof TIPOS_OBJETO_PRESTAMO)[number];

export interface MovimientoFisico {
  id: string;
  organizacionId: IdOrganizacion;
  tipoObjeto: TipoObjetoPrestamo;
  objetoId: string;
  objetoDescripcion: string;
  ubicacionOrigenId?: string | undefined;
  solicitanteId: string;
  entregadoPorId?: string | undefined;
  unidadId?: string | undefined;
  motivo: string;
  fechaSolicitud: FechaISO;
  fechaSalida?: FechaISO | undefined;
  fechaCompromiso: FechaISO;
  fechaDevolucion?: FechaISO | undefined;
  estado: EstadoMovimiento;
  observaciones: string;
}

// ---------------------------------------------------------------------------
// Etiquetas, notificaciones, búsquedas
// ---------------------------------------------------------------------------

export interface Etiqueta {
  id: string;
  organizacionId: IdOrganizacion;
  nombre: string;
  color: string;
}

export interface EtiquetaDocumento {
  id: string;
  organizacionId: IdOrganizacion;
  documentoId: string;
  etiquetaId: string;
}

export const TIPOS_NOTIFICACION = [
  "documento_rechazado",
  "documento_aprobado",
  "correccion_solicitada",
  "prestamo_por_vencer",
  "prestamo_vencido",
  "expediente_incompleto",
  "lote_terminado",
  "retencion_proxima",
] as const;

export type TipoNotificacion = (typeof TIPOS_NOTIFICACION)[number];

export interface Notificacion {
  id: string;
  organizacionId: IdOrganizacion;
  destinatarioId?: string | undefined;
  tipo: TipoNotificacion;
  titulo: string;
  descripcion: string;
  ruta?: string | undefined;
  leida: boolean;
  creadaEn: FechaISO;
}

export interface CriteriosBusqueda {
  texto: string;
  tipoDocumentalId: string;
  nodoClasificacionId: string;
  unidadId: string;
  clasificacion: string;
  estado: string;
  ubicacionId: string;
  etiqueta: string;
  desde: string;
  hasta: string;
  incluirOCR: boolean;
}

export interface BusquedaGuardada {
  id: string;
  organizacionId: IdOrganizacion;
  perfilId: string;
  nombre: string;
  criterios: CriteriosBusqueda;
  creadaEn: FechaISO;
}

// ---------------------------------------------------------------------------
// Auditoría
// ---------------------------------------------------------------------------

export const ACCIONES_AUDITORIA = [
  "crear",
  "editar",
  "ver_sensible",
  "descargar",
  "aprobar",
  "rechazar",
  "mover",
  "prestar",
  "devolver",
  "cambiar_permisos",
  "cambiar_clasificacion",
  "nueva_version",
  "acceso",
  "denegado",
] as const;

export type AccionAuditoria = (typeof ACCIONES_AUDITORIA)[number];

export const ETIQUETA_ACCION: Record<AccionAuditoria, string> = {
  crear: "Creación",
  editar: "Edición",
  ver_sensible: "Consulta sensible",
  descargar: "Descarga",
  aprobar: "Aprobación",
  rechazar: "Rechazo",
  mover: "Movimiento",
  prestar: "Préstamo",
  devolver: "Devolución",
  cambiar_permisos: "Cambio de permisos",
  cambiar_clasificacion: "Cambio de clasificación",
  nueva_version: "Nueva versión",
  acceso: "Acceso",
  denegado: "Acceso denegado",
};

export interface EventoAuditoria {
  id: string;
  organizacionId: IdOrganizacion;
  fecha: FechaISO;
  perfilId: string;
  usuarioNombre: string;
  rol: ClaveRol;
  accion: AccionAuditoria;
  entidad: string;
  entidadId: string;
  modulo: string;
  contexto: string;
  resultado: "exitoso" | "denegado";
  ip: string;
  dispositivo: string;
  antes?: Record<string, string> | undefined;
  despues?: Record<string, string> | undefined;
}

// ---------------------------------------------------------------------------
// Contenedor de datos
// ---------------------------------------------------------------------------

/** Instantánea completa del almacén. Un driver de backend materializa esto. */
export interface BaseSiged {
  organizaciones: Organizacion[];
  configuraciones: ConfiguracionOrg[];
  unidades: UnidadOrganizativa[];
  perfiles: Perfil[];
  asignaciones: AsignacionRol[];
  ubicaciones: UbicacionArchivo[];
  clasificacion: NodoClasificacion[];
  tiposDocumentales: TipoDocumental[];
  definicionesCampo: DefinicionCampo[];
  valoresMetadato: ValorMetadato[];
  reglasRetencion: ReglaRetencion[];
  tiposExpediente: TipoExpediente[];
  requisitos: RequisitoTipoExpediente[];
  expedientes: Expediente[];
  documentos: Documento[];
  versiones: VersionDocumento[];
  expedienteDocumentos: ExpedienteDocumento[];
  lotes: LoteDigitalizacion[];
  extracciones: ExtraccionOCR[];
  revisiones: RevisionCalidad[];
  movimientos: MovimientoFisico[];
  etiquetas: Etiqueta[];
  etiquetasDocumento: EtiquetaDocumento[];
  notificaciones: Notificacion[];
  busquedasGuardadas: BusquedaGuardada[];
  auditoria: EventoAuditoria[];
}
