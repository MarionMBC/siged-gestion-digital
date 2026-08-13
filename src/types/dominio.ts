export type EstadoAfiliado =
  | "activo"
  | "jubilado"
  | "pensionado"
  | "suspendido"
  | "fallecido"
  | "retirado";

export type EstadoExpediente =
  | "digitalizado"
  | "en_calidad"
  | "observado"
  | "aprobado"
  | "archivado"
  | "prestado";

export type EstadoTramite =
  | "recibido"
  | "en_revision"
  | "subsanacion"
  | "en_dictamen"
  | "aprobado"
  | "rechazado"
  | "notificado"
  | "cerrado";

export type Prioridad = "baja" | "normal" | "alta" | "urgente";

export interface Beneficiario {
  id: string;
  nombre: string;
  identidad: string;
  parentesco: string;
  porcentaje: number;
}

export interface Afiliado {
  id: string;
  identidad: string;
  nombres: string;
  apellidos: string;
  fechaNacimiento: string;
  sexo: "M" | "F";
  estado: EstadoAfiliado;
  institucion: string;
  cargo: string;
  fechaIngreso: string;
  anosServicio: number;
  salarioBase: number;
  aportacionMensual: number;
  totalAportado: number;
  departamento: string;
  municipio: string;
  direccion: string;
  telefono: string;
  correo: string;
  foto?: string | undefined;
  beneficiarios: Beneficiario[];
  expedienteId?: string | undefined;
  completitudExpediente: number;
}

export interface Documento {
  id: string;
  nombre: string;
  tipoDocumental: string;
  folios: number;
  paginaInicio: number;
  formato: "PDF" | "JPG" | "TIFF" | "PNG";
  tamanoKB: number;
  fechaCarga: string;
  cargadoPor: string;
  ocr: boolean;
  calidadDPI: number;
  version: number;
  estado: "vigente" | "reemplazado" | "observado";
  textoOCR?: string | undefined;
}

export interface UbicacionFisica {
  sede: string;
  deposito: string;
  estante: string;
  caja: string;
  lote: string;
}

export interface Expediente {
  id: string;
  afiliadoId: string;
  afiliadoNombre: string;
  estado: EstadoExpediente;
  totalFolios: number;
  totalDocumentos: number;
  ubicacionFisica: UbicacionFisica;
  fechaDigitalizacion: string;
  digitalizadoPor: string;
  fechaRevision?: string | undefined;
  revisadoPor?: string | undefined;
  documentos: Documento[];
  completitud: number;
  observaciones: number;
  tamanoMB: number;
}

export interface RequisitoTramite {
  nombre: string;
  obligatorio: boolean;
  entregado: boolean;
  observacion?: string | undefined;
}

export interface EventoTramite {
  fecha: string;
  etapa: string;
  accion: string;
  usuario: string;
  rol: string;
  comentario?: string | undefined;
  duracionHoras?: number | undefined;
  resultado: "completado" | "en_curso" | "pendiente" | "rechazado";
}

export interface Tramite {
  id: string;
  tipo: string;
  afiliadoId: string;
  afiliadoNombre: string;
  afiliadoIdentidad: string;
  estado: EstadoTramite;
  prioridad: Prioridad;
  fechaRecepcion: string;
  fechaLimite: string;
  diasTranscurridos: number;
  slaPorcentaje: number;
  etapaActual: string;
  responsable: string;
  sede: string;
  montoEstimado?: number | undefined;
  requisitos: RequisitoTramite[];
  historial: EventoTramite[];
}

export interface PasoRuta {
  estacion: string;
  responsable: string;
  fechaInicio: string;
  fechaFin?: string | undefined;
  duracionHoras?: number | undefined;
  estado: "completado" | "en_curso" | "pendiente";
  observaciones?: string | undefined;
}

export interface Lote {
  id: string;
  cajaId: string;
  sede: string;
  departamento: string;
  municipio: string;
  fichasRequeridas: number;
  fichasDigitalizadas: number;
  estado: "abierto" | "en_proceso" | "en_calidad" | "cerrado";
  fechaCreacion: string;
  creadoPor: string;
  observaciones: string;
  pasos: PasoRuta[];
}

export interface Caja {
  id: string;
  sede: string;
  deposito: string;
  estante: string;
  nivel: string;
  capacidad: number;
  ocupacion: number;
  estado: "disponible" | "llena" | "sellada";
  codigoQR: string;
}

export type AccionAuditoria =
  | "consulta"
  | "creacion"
  | "modificacion"
  | "eliminacion"
  | "descarga"
  | "impresion"
  | "acceso"
  | "firma";

export interface EventoAuditoria {
  id: string;
  fecha: string;
  usuario: string;
  rol: string;
  accion: AccionAuditoria;
  modulo: string;
  entidad: string;
  entidadId: string;
  ip: string;
  dispositivo: string;
  resultado: "exitoso" | "denegado";
  detalle: string;
  antes?: Record<string, string | number> | undefined;
  despues?: Record<string, string | number> | undefined;
}

export interface Usuario {
  id: string;
  nombre: string;
  identidad: string;
  correo: string;
  rol: string;
  sede: string;
  estado: "activo" | "inactivo" | "bloqueado";
  ultimoAcceso: string;
  mfaActivo: boolean;
  avatar?: string | undefined;
}

export interface Prestamo {
  id: string;
  expedienteId: string;
  afiliadoNombre: string;
  solicitante: string;
  motivo: string;
  fechaSalida: string;
  fechaCompromiso: string;
  fechaDevolucion?: string | undefined;
  estado: "vigente" | "vencido" | "devuelto";
}

export interface Notificacion {
  id: string;
  titulo: string;
  descripcion: string;
  fecha: string;
  tipo: "info" | "success" | "warning" | "destructive";
  leida: boolean;
  ruta?: string | undefined;
}
