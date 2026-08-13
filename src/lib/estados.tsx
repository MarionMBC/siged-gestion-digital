import {
  Archive,
  BadgeCheck,
  Ban,
  CheckCircle2,
  Clock,
  FileSearch,
  FileWarning,
  Hourglass,
  Lock,
  MinusCircle,
  PauseCircle,
  Scale,
  Send,
  ShieldAlert,
  UserCheck,
  UserMinus,
  UserX,
  XCircle,
  type LucideIcon,
} from "lucide-react";

export type ToneBadge =
  | "exito"
  | "advertencia"
  | "info"
  | "acento"
  | "peligro"
  | "neutro"
  | "suave";

export interface DefinicionEstado {
  etiqueta: string;
  tono: ToneBadge;
  icono: LucideIcon;
}

export const estadosAfiliado: Record<string, DefinicionEstado> = {
  activo: { etiqueta: "Activo", tono: "exito", icono: UserCheck },
  jubilado: { etiqueta: "Jubilado", tono: "info", icono: BadgeCheck },
  pensionado: { etiqueta: "Pensionado", tono: "suave", icono: Scale },
  suspendido: { etiqueta: "Suspendido", tono: "advertencia", icono: PauseCircle },
  fallecido: { etiqueta: "Fallecido", tono: "neutro", icono: UserX },
  retirado: { etiqueta: "Retirado", tono: "neutro", icono: UserMinus },
};

export const estadosExpediente: Record<string, DefinicionEstado> = {
  digitalizado: { etiqueta: "Digitalizado", tono: "info", icono: FileSearch },
  en_calidad: { etiqueta: "En calidad", tono: "advertencia", icono: Hourglass },
  observado: { etiqueta: "Observado", tono: "peligro", icono: FileWarning },
  aprobado: { etiqueta: "Aprobado", tono: "exito", icono: CheckCircle2 },
  archivado: { etiqueta: "Archivado", tono: "neutro", icono: Archive },
  prestado: { etiqueta: "Prestado", tono: "acento", icono: Send },
};

export const estadosTramite: Record<string, DefinicionEstado> = {
  recibido: { etiqueta: "Recibido", tono: "info", icono: Clock },
  en_revision: { etiqueta: "En revisión", tono: "suave", icono: FileSearch },
  subsanacion: { etiqueta: "Subsanación", tono: "advertencia", icono: FileWarning },
  en_dictamen: { etiqueta: "En dictamen", tono: "acento", icono: Scale },
  aprobado: { etiqueta: "Aprobado", tono: "exito", icono: CheckCircle2 },
  rechazado: { etiqueta: "Rechazado", tono: "peligro", icono: XCircle },
  notificado: { etiqueta: "Notificado", tono: "info", icono: Send },
  cerrado: { etiqueta: "Cerrado", tono: "neutro", icono: Lock },
};

export const estadosPrioridad: Record<string, DefinicionEstado> = {
  baja: { etiqueta: "Baja", tono: "neutro", icono: MinusCircle },
  normal: { etiqueta: "Normal", tono: "info", icono: MinusCircle },
  alta: { etiqueta: "Alta", tono: "advertencia", icono: ShieldAlert },
  urgente: { etiqueta: "Urgente", tono: "peligro", icono: ShieldAlert },
};

export const estadosLote: Record<string, DefinicionEstado> = {
  abierto: { etiqueta: "Abierto", tono: "info", icono: Clock },
  en_proceso: { etiqueta: "En proceso", tono: "suave", icono: Hourglass },
  en_calidad: { etiqueta: "En calidad", tono: "advertencia", icono: FileSearch },
  cerrado: { etiqueta: "Cerrado", tono: "exito", icono: CheckCircle2 },
};

export const estadosGenericos: Record<string, DefinicionEstado> = {
  vigente: { etiqueta: "Vigente", tono: "exito", icono: CheckCircle2 },
  reemplazado: { etiqueta: "Reemplazado", tono: "neutro", icono: Archive },
  disponible: { etiqueta: "Disponible", tono: "exito", icono: CheckCircle2 },
  llena: { etiqueta: "Llena", tono: "advertencia", icono: Archive },
  sellada: { etiqueta: "Sellada", tono: "neutro", icono: Lock },
  inactivo: { etiqueta: "Inactivo", tono: "neutro", icono: MinusCircle },
  bloqueado: { etiqueta: "Bloqueado", tono: "peligro", icono: Ban },
  vencido: { etiqueta: "Vencido", tono: "peligro", icono: ShieldAlert },
  devuelto: { etiqueta: "Devuelto", tono: "exito", icono: CheckCircle2 },
  completado: { etiqueta: "Completado", tono: "exito", icono: CheckCircle2 },
  en_curso: { etiqueta: "En curso", tono: "info", icono: Hourglass },
  pendiente: { etiqueta: "Pendiente", tono: "neutro", icono: Clock },
  exitoso: { etiqueta: "Exitoso", tono: "exito", icono: CheckCircle2 },
  denegado: { etiqueta: "Denegado", tono: "peligro", icono: Ban },
};

const catalogoCompleto: Record<string, DefinicionEstado> = {
  ...estadosGenericos,
  ...estadosLote,
  ...estadosPrioridad,
  ...estadosExpediente,
  ...estadosAfiliado,
  ...estadosTramite,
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
