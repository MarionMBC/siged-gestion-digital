import type { AccionAuditoria } from "@/types/dominio";

/** Etiquetas institucionales de las acciones registradas en la bitácora. */
export const ETIQUETAS_ACCION: Record<AccionAuditoria, string> = {
  consulta: "Consulta",
  creacion: "Creación",
  modificacion: "Modificación",
  eliminacion: "Eliminación",
  descarga: "Descarga",
  impresion: "Impresión",
  acceso: "Acceso",
  firma: "Firma electrónica",
};
