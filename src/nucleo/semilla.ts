/** Composición de la base inicial de SIGED. */

import type { BaseSiged, Expediente, ExpedienteDocumento, RequisitoTipoExpediente } from "./modelo";
import {
  ASIGNACIONES,
  CLASIFICACION,
  CONFIGURACION,
  DEFINICIONES_CAMPO,
  ETIQUETAS,
  ORGANIZACION,
  PERFILES,
  REGLAS_RETENCION,
  REQUISITOS,
  TIPOS_DOCUMENTALES,
  TIPOS_EXPEDIENTE,
  UBICACIONES,
  UNIDADES,
} from "./semilla-configuracion";
import { generarOperacion } from "./semilla-operacion";

/**
 * Completitud del expediente: porcentaje de requisitos OBLIGATORIOS del tipo
 * que ya tienen al menos un documento asociado. Los opcionales y condicionales
 * no penalizan. Nunca se escribe a mano: se recalcula ante cada cambio de
 * asociación.
 */
export function calcularCompletitud(
  expediente: Pick<Expediente, "id" | "tipoExpedienteId">,
  requisitos: RequisitoTipoExpediente[],
  vinculos: ExpedienteDocumento[],
): number {
  const obligatorios = requisitos.filter(
    (r) => r.tipoExpedienteId === expediente.tipoExpedienteId && r.exigencia === "obligatorio",
  );
  if (obligatorios.length === 0) return 100;
  const cubiertos = obligatorios.filter((r) =>
    vinculos.some((v) => v.expedienteId === expediente.id && v.requisitoId === r.id),
  );
  return Math.round((cubiertos.length / obligatorios.length) * 100);
}

export function crearBaseInicial(): BaseSiged {
  const operacion = generarOperacion();

  const expedientes = operacion.expedientes.map((e) => ({
    ...e,
    completitud: calcularCompletitud(e, REQUISITOS, operacion.expedienteDocumentos),
  }));

  return {
    organizaciones: [ORGANIZACION],
    configuraciones: [CONFIGURACION],
    unidades: UNIDADES,
    perfiles: PERFILES,
    asignaciones: ASIGNACIONES,
    ubicaciones: UBICACIONES,
    clasificacion: CLASIFICACION,
    tiposDocumentales: TIPOS_DOCUMENTALES,
    definicionesCampo: DEFINICIONES_CAMPO,
    valoresMetadato: operacion.valoresMetadato,
    reglasRetencion: REGLAS_RETENCION,
    tiposExpediente: TIPOS_EXPEDIENTE,
    requisitos: REQUISITOS,
    expedientes,
    documentos: operacion.documentos,
    versiones: operacion.versiones,
    expedienteDocumentos: operacion.expedienteDocumentos,
    lotes: operacion.lotes,
    extracciones: operacion.extracciones,
    revisiones: operacion.revisiones,
    movimientos: operacion.movimientos,
    etiquetas: ETIQUETAS,
    etiquetasDocumento: [],
    notificaciones: operacion.notificaciones,
    busquedasGuardadas: operacion.busquedasGuardadas,
    auditoria: operacion.auditoria,
  };
}
