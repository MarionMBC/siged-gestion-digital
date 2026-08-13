import {
  Archive,
  ArchiveRestore,
  Ban,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
  FileSearch,
  FileWarning,
  FolderCheck,
  FolderOpen,
  Hourglass,
  Lock,
  MinusCircle,
  PenLine,
  ScanLine,
  Send,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Truck,
  Upload,
  XCircle,
  type LucideIcon,
} from "lucide-react";

export type ToneBadge =
  "exito" | "advertencia" | "info" | "acento" | "peligro" | "neutro" | "suave";

export interface DefinicionEstado {
  etiqueta: string;
  tono: ToneBadge;
  icono: LucideIcon;
}

export const estadosDocumento: Record<string, DefinicionEstado> = {
  cargado: { etiqueta: "Cargado", tono: "neutro", icono: Upload },
  pendiente_indexacion: {
    etiqueta: "Pendiente de indexación",
    tono: "advertencia",
    icono: PenLine,
  },
  indexado: { etiqueta: "Indexado", tono: "info", icono: FileCheck2 },
  pendiente_qc: { etiqueta: "Pendiente de QC", tono: "advertencia", icono: Hourglass },
  rechazado: { etiqueta: "Rechazado", tono: "peligro", icono: XCircle },
  corregido: { etiqueta: "Corregido", tono: "suave", icono: FileSearch },
  validado: { etiqueta: "Validado", tono: "exito", icono: CheckCircle2 },
  archivado: { etiqueta: "Archivado", tono: "neutro", icono: Archive },
};

export const estadosExpediente: Record<string, DefinicionEstado> = {
  abierto: { etiqueta: "Abierto", tono: "info", icono: FolderOpen },
  en_integracion: { etiqueta: "En integración", tono: "suave", icono: Upload },
  en_revision: { etiqueta: "En revisión", tono: "advertencia", icono: FileSearch },
  completo: { etiqueta: "Completo", tono: "exito", icono: FolderCheck },
  observado: { etiqueta: "Observado", tono: "peligro", icono: FileWarning },
  cerrado: { etiqueta: "Cerrado", tono: "neutro", icono: Lock },
  transferido: { etiqueta: "Transferido", tono: "acento", icono: ArchiveRestore },
};

export const estadosLote: Record<string, DefinicionEstado> = {
  recibido: { etiqueta: "Recibido", tono: "neutro", icono: Clock },
  preparacion: { etiqueta: "Preparación", tono: "suave", icono: PenLine },
  digitalizado: { etiqueta: "Digitalizado", tono: "info", icono: ScanLine },
  pendiente_indexacion: {
    etiqueta: "Pendiente de indexación",
    tono: "advertencia",
    icono: PenLine,
  },
  indexado: { etiqueta: "Indexado", tono: "info", icono: FileCheck2 },
  pendiente_qc: { etiqueta: "Pendiente de QC", tono: "advertencia", icono: Hourglass },
  rechazado: { etiqueta: "Rechazado", tono: "peligro", icono: XCircle },
  corregido: { etiqueta: "Corregido", tono: "suave", icono: FileSearch },
  validado: { etiqueta: "Validado", tono: "exito", icono: CheckCircle2 },
  archivado: { etiqueta: "Archivado", tono: "neutro", icono: Archive },
};

export const estadosMovimiento: Record<string, DefinicionEstado> = {
  solicitado: { etiqueta: "Solicitado", tono: "neutro", icono: Clock },
  autorizado: { etiqueta: "Autorizado", tono: "info", icono: ShieldCheck },
  entregado: { etiqueta: "Fuera de archivo", tono: "acento", icono: Truck },
  devuelto: { etiqueta: "Devuelto", tono: "exito", icono: CheckCircle2 },
  vencido: { etiqueta: "Vencido", tono: "peligro", icono: ShieldAlert },
  cancelado: { etiqueta: "Cancelado", tono: "neutro", icono: Ban },
};

export const estadosClasificacion: Record<string, DefinicionEstado> = {
  publico: { etiqueta: "Público", tono: "neutro", icono: Eye },
  interno: { etiqueta: "Uso interno", tono: "info", icono: ShieldCheck },
  confidencial: { etiqueta: "Confidencial", tono: "advertencia", icono: Lock },
  reservado: { etiqueta: "Reservado", tono: "peligro", icono: ShieldAlert },
};

export const estadosPrioridad: Record<string, DefinicionEstado> = {
  baja: { etiqueta: "Baja", tono: "neutro", icono: MinusCircle },
  normal: { etiqueta: "Normal", tono: "info", icono: MinusCircle },
  alta: { etiqueta: "Alta", tono: "advertencia", icono: ShieldAlert },
  urgente: { etiqueta: "Urgente", tono: "peligro", icono: ShieldAlert },
};

export const estadosGenericos: Record<string, DefinicionEstado> = {
  aprobado: { etiqueta: "Aprobado", tono: "exito", icono: CheckCircle2 },
  correccion_solicitada: { etiqueta: "Corrección solicitada", tono: "advertencia", icono: PenLine },
  disponible: { etiqueta: "Disponible", tono: "exito", icono: CheckCircle2 },
  parcial: { etiqueta: "Parcial", tono: "info", icono: Archive },
  llena: { etiqueta: "Llena", tono: "advertencia", icono: Archive },
  sellada: { etiqueta: "Sellada", tono: "neutro", icono: Lock },
  fuera_servicio: { etiqueta: "Fuera de servicio", tono: "peligro", icono: Ban },
  activo: { etiqueta: "Activo", tono: "exito", icono: CheckCircle2 },
  inactivo: { etiqueta: "Inactivo", tono: "neutro", icono: MinusCircle },
  bloqueado: { etiqueta: "Bloqueado", tono: "peligro", icono: Ban },
  exitoso: { etiqueta: "Exitoso", tono: "exito", icono: CheckCircle2 },
  denegado: { etiqueta: "Denegado", tono: "peligro", icono: Ban },
  obligatorio: { etiqueta: "Obligatorio", tono: "peligro", icono: ShieldAlert },
  opcional: { etiqueta: "Opcional", tono: "neutro", icono: MinusCircle },
  condicional: { etiqueta: "Condicional", tono: "advertencia", icono: FileWarning },
  conservacion_permanente: { etiqueta: "Conservación permanente", tono: "acento", icono: Archive },
  eliminacion: { etiqueta: "Eliminación", tono: "peligro", icono: Trash2 },
  seleccion: { etiqueta: "Selección documental", tono: "info", icono: FileSearch },
  sugerido: { etiqueta: "Sugerido", tono: "advertencia", icono: Send },
  confirmado: { etiqueta: "Confirmado", tono: "exito", icono: CheckCircle2 },
  descartado: { etiqueta: "Descartado", tono: "neutro", icono: XCircle },
};

const catalogoCompleto: Record<string, DefinicionEstado> = {
  ...estadosGenericos,
  ...estadosPrioridad,
  ...estadosClasificacion,
  ...estadosMovimiento,
  ...estadosLote,
  ...estadosExpediente,
  ...estadosDocumento,
};

export function resolverEstado(
  estado: string,
  catalogo?: Record<string, DefinicionEstado>,
): DefinicionEstado {
  const fuente = catalogo ?? catalogoCompleto;
  return (
    fuente[estado] ??
    catalogoCompleto[estado] ?? {
      etiqueta: estado.replace(/_/g, " "),
      tono: "neutro" as ToneBadge,
      icono: MinusCircle,
    }
  );
}
