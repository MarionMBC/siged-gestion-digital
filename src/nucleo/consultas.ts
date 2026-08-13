/**
 * Consultas derivadas.
 *
 * Todo indicador de la aplicación se calcula aquí a partir de la base. No hay
 * constantes de negocio ni series precocinadas: si un número aparece en
 * pantalla, sale de estos cálculos.
 */

import type {
  BaseSiged,
  Clasificacion,
  CriteriosBusqueda,
  Documento,
  EstadoDocumento,
  Expediente,
  NodoClasificacion,
  UbicacionArchivo,
} from "./modelo";

// ---------------------------------------------------------------------------
// Utilidades de fecha
// ---------------------------------------------------------------------------

const DIA = 86_400_000;

function mismoDia(a: string, b: Date): boolean {
  const f = new Date(a);
  return (
    f.getFullYear() === b.getFullYear() &&
    f.getMonth() === b.getMonth() &&
    f.getDate() === b.getDate()
  );
}

function mismoMes(a: string, b: Date): boolean {
  const f = new Date(a);
  return f.getFullYear() === b.getFullYear() && f.getMonth() === b.getMonth();
}

function diasEntre(a: string, b: Date): number {
  return Math.round((new Date(a).getTime() - b.getTime()) / DIA);
}

// ---------------------------------------------------------------------------
// Indicadores del panel
// ---------------------------------------------------------------------------

export interface Indicadores {
  expedientes: number;
  documentos: number;
  digitalizadosHoy: number;
  digitalizadosMes: number;
  pendientesIndexacion: number;
  pendientesCalidad: number;
  rechazados: number;
  expedientesCompletos: number;
  expedientesIncompletos: number;
  documentosSinUbicacion: number;
  prestamosActivos: number;
  prestamosVencidos: number;
  proximosRetencion: number;
}

const ESTADOS_ACTIVOS_PRESTAMO = ["solicitado", "autorizado", "entregado"];

export function indicadores(base: BaseSiged, ahora = new Date()): Indicadores {
  const documentos = base.documentos;
  return {
    expedientes: base.expedientes.length,
    documentos: documentos.length,
    digitalizadosHoy: documentos.filter((d) => mismoDia(d.fechaDigitalizacion, ahora)).length,
    digitalizadosMes: documentos.filter((d) => mismoMes(d.fechaDigitalizacion, ahora)).length,
    pendientesIndexacion: documentos.filter(
      (d) => d.estado === "pendiente_indexacion" || d.estado === "cargado",
    ).length,
    pendientesCalidad: documentos.filter((d) => d.estado === "pendiente_qc").length,
    rechazados: documentos.filter((d) => d.estado === "rechazado").length,
    expedientesCompletos: base.expedientes.filter((e) => e.completitud === 100).length,
    expedientesIncompletos: base.expedientes.filter((e) => e.completitud < 100).length,
    documentosSinUbicacion: documentos.filter((d) => !d.ubicacionId).length,
    prestamosActivos: base.movimientos.filter((m) => ESTADOS_ACTIVOS_PRESTAMO.includes(m.estado))
      .length,
    prestamosVencidos: base.movimientos.filter((m) => m.estado === "vencido").length,
    proximosRetencion: proyeccionRetencion(base, ahora).filter((p) => p.diasRestantes <= 180)
      .length,
  };
}

// ---------------------------------------------------------------------------
// Series para gráficos
// ---------------------------------------------------------------------------

const MESES_CORTOS = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

export interface PuntoMes {
  mes: string;
  digitalizados: number;
  validados: number;
  archivados: number;
}

export function digitalizacionMensual(base: BaseSiged, meses = 12, ahora = new Date()): PuntoMes[] {
  const salida: PuntoMes[] = [];
  for (let i = meses - 1; i >= 0; i -= 1) {
    const referencia = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1);
    const delMes = base.documentos.filter((d) => mismoMes(d.fechaDigitalizacion, referencia));
    salida.push({
      mes: `${MESES_CORTOS[referencia.getMonth()]} ${String(referencia.getFullYear()).slice(2)}`,
      digitalizados: delMes.length,
      validados: delMes.filter((d) => d.estado === "validado" || d.estado === "archivado").length,
      archivados: delMes.filter((d) => d.estado === "archivado").length,
    });
  }
  return salida;
}

function contarPor<T extends string>(
  documentos: Documento[],
  clave: (d: Documento) => T | undefined,
): Array<{ nombre: T; cantidad: number }> {
  const mapa = new Map<T, number>();
  for (const documento of documentos) {
    const valor = clave(documento);
    if (!valor) continue;
    mapa.set(valor, (mapa.get(valor) ?? 0) + 1);
  }
  return [...mapa.entries()]
    .map(([nombre, cantidad]) => ({ nombre, cantidad }))
    .sort((a, b) => b.cantidad - a.cantidad);
}

export function documentosPorArea(base: BaseSiged) {
  const nombre = new Map(base.unidades.map((u) => [u.id, u.nombre]));
  return contarPor(base.documentos, (d) => (d.unidadId ? nombre.get(d.unidadId) : undefined));
}

/** Sube por el árbol de clasificación hasta el nivel pedido. */
function ancestroDeNivel(
  nodos: Map<string, NodoClasificacion>,
  id: string | undefined,
  nivel: NodoClasificacion["nivel"],
): NodoClasificacion | undefined {
  let actual = id ? nodos.get(id) : undefined;
  while (actual && actual.nivel !== nivel) {
    actual = actual.padreId ? nodos.get(actual.padreId) : undefined;
  }
  return actual;
}

export function documentosPorSeccion(base: BaseSiged) {
  const nodos = new Map(base.clasificacion.map((n) => [n.id, n]));
  return contarPor(
    base.documentos,
    (d) => ancestroDeNivel(nodos, d.nodoClasificacionId, "seccion")?.nombre,
  );
}

export function documentosPorSerie(base: BaseSiged) {
  const nodos = new Map(base.clasificacion.map((n) => [n.id, n]));
  return contarPor(
    base.documentos,
    (d) => ancestroDeNivel(nodos, d.nodoClasificacionId, "serie")?.nombre,
  ).slice(0, 10);
}

export function documentosPorTipo(base: BaseSiged) {
  const nombre = new Map(base.tiposDocumentales.map((t) => [t.id, t.nombre]));
  return contarPor(base.documentos, (d) => nombre.get(d.tipoDocumentalId)).slice(0, 10);
}

export function expedientesPorEstado(base: BaseSiged) {
  const mapa = new Map<string, number>();
  for (const expediente of base.expedientes) {
    mapa.set(expediente.estado, (mapa.get(expediente.estado) ?? 0) + 1);
  }
  return [...mapa.entries()].map(([estado, cantidad]) => ({ estado, cantidad }));
}

export function productividadPorDigitalizador(base: BaseSiged) {
  const nombre = new Map(base.perfiles.map((p) => [p.id, p.nombre]));
  return contarPor(base.documentos, (d) => nombre.get(d.digitalizadorId))
    .slice(0, 8)
    .map((f) => ({ digitalizador: f.nombre, documentos: f.cantidad }));
}

export function resumenCalidad(base: BaseSiged) {
  const total = base.revisiones.length;
  const aprobados = base.revisiones.filter((r) => r.resultado === "aprobado").length;
  const rechazados = base.revisiones.filter((r) => r.resultado === "rechazado").length;
  const correcciones = base.revisiones.filter(
    (r) => r.resultado === "correccion_solicitada",
  ).length;
  return {
    total,
    aprobados,
    rechazados,
    correcciones,
    tasaAprobacion: total === 0 ? 0 : Math.round((aprobados / total) * 100),
  };
}

// ---------------------------------------------------------------------------
// Checklist y completitud
// ---------------------------------------------------------------------------

export interface FilaChecklist {
  requisitoId: string;
  tipoDocumental: string;
  exigencia: "obligatorio" | "opcional" | "condicional";
  condicion?: string | undefined;
  cumplido: boolean;
  documentoId?: string | undefined;
}

export function checklistDe(base: BaseSiged, expediente: Expediente): FilaChecklist[] {
  const tipos = new Map(base.tiposDocumentales.map((t) => [t.id, t.nombre]));
  return base.requisitos
    .filter((r) => r.tipoExpedienteId === expediente.tipoExpedienteId)
    .sort((a, b) => a.orden - b.orden)
    .map((requisito) => {
      const vinculo = base.expedienteDocumentos.find(
        (v) => v.expedienteId === expediente.id && v.requisitoId === requisito.id,
      );
      return {
        requisitoId: requisito.id,
        tipoDocumental: tipos.get(requisito.tipoDocumentalId) ?? requisito.tipoDocumentalId,
        exigencia: requisito.exigencia,
        condicion: requisito.condicion,
        cumplido: Boolean(vinculo),
        documentoId: vinculo?.documentoId,
      };
    });
}

export function documentosDeExpediente(base: BaseSiged, expedienteId: string): Documento[] {
  const ids = new Set(
    base.expedienteDocumentos
      .filter((v) => v.expedienteId === expedienteId)
      .map((v) => v.documentoId),
  );
  return base.documentos.filter((d) => ids.has(d.id) || d.expedienteId === expedienteId);
}

// ---------------------------------------------------------------------------
// Ubicaciones físicas
// ---------------------------------------------------------------------------

export interface NodoUbicacion extends UbicacionArchivo {
  hijos: NodoUbicacion[];
  documentos: number;
}

export function arbolUbicaciones(base: BaseSiged): NodoUbicacion[] {
  const conteo = new Map<string, number>();
  for (const documento of base.documentos) {
    if (!documento.ubicacionId) continue;
    conteo.set(documento.ubicacionId, (conteo.get(documento.ubicacionId) ?? 0) + 1);
  }

  const nodos = new Map<string, NodoUbicacion>(
    base.ubicaciones.map((u) => [u.id, { ...u, hijos: [], documentos: conteo.get(u.id) ?? 0 }]),
  );
  const raices: NodoUbicacion[] = [];
  for (const nodo of nodos.values()) {
    if (nodo.padreId && nodos.has(nodo.padreId)) {
      nodos.get(nodo.padreId)!.hijos.push(nodo);
    } else {
      raices.push(nodo);
    }
  }

  // Los documentos de un contenedor cuentan hacia arriba.
  function acumular(nodo: NodoUbicacion): number {
    const total = nodo.hijos.reduce((suma, hijo) => suma + acumular(hijo), nodo.documentos);
    nodo.documentos = total;
    return total;
  }
  raices.forEach(acumular);
  return raices;
}

export function rutaUbicacion(
  base: BaseSiged,
  ubicacionId: string | undefined,
): UbicacionArchivo[] {
  if (!ubicacionId) return [];
  const mapa = new Map(base.ubicaciones.map((u) => [u.id, u]));
  const ruta: UbicacionArchivo[] = [];
  let actual = mapa.get(ubicacionId);
  while (actual) {
    ruta.unshift(actual);
    actual = actual.padreId ? mapa.get(actual.padreId) : undefined;
  }
  return ruta;
}

export function contenidoDeUbicacion(base: BaseSiged, ubicacionId: string) {
  const descendientes = new Set<string>([ubicacionId]);
  let creció = true;
  while (creció) {
    creció = false;
    for (const ubicacion of base.ubicaciones) {
      if (
        ubicacion.padreId &&
        descendientes.has(ubicacion.padreId) &&
        !descendientes.has(ubicacion.id)
      ) {
        descendientes.add(ubicacion.id);
        creció = true;
      }
    }
  }
  return {
    documentos: base.documentos.filter((d) => d.ubicacionId && descendientes.has(d.ubicacionId)),
    expedientes: base.expedientes.filter((e) => e.ubicacionId && descendientes.has(e.ubicacionId)),
  };
}

// ---------------------------------------------------------------------------
// Retención
// ---------------------------------------------------------------------------

export interface ProyeccionRetencion {
  documentoId: string;
  codigo: string;
  titulo: string;
  serie: string;
  fechaTransferencia: string;
  diasRestantes: number;
  disposicion: string;
  bloqueoLegal: boolean;
}

export function proyeccionRetencion(base: BaseSiged, ahora = new Date()): ProyeccionRetencion[] {
  const nodos = new Map(base.clasificacion.map((n) => [n.id, n]));
  const reglaPorNodo = new Map(base.reglasRetencion.map((r) => [r.nodoClasificacionId, r]));

  const salida: ProyeccionRetencion[] = [];
  for (const documento of base.documentos) {
    const serie = ancestroDeNivel(nodos, documento.nodoClasificacionId, "serie");
    if (!serie) continue;
    const regla = reglaPorNodo.get(serie.id);
    if (!regla || !regla.activa) continue;

    const base_ = new Date(documento.fechaDocumento);
    const transferencia = new Date(base_);
    transferencia.setFullYear(transferencia.getFullYear() + regla.anosGestion);

    salida.push({
      documentoId: documento.id,
      codigo: documento.codigo,
      titulo: documento.titulo,
      serie: serie.nombre,
      fechaTransferencia: transferencia.toISOString(),
      diasRestantes: diasEntre(transferencia.toISOString(), ahora),
      disposicion: regla.disposicion,
      bloqueoLegal: regla.bloqueoLegal,
    });
  }
  return salida.sort((a, b) => a.diasRestantes - b.diasRestantes);
}

// ---------------------------------------------------------------------------
// Búsqueda
// ---------------------------------------------------------------------------

export interface ResultadoBusqueda {
  documento: Documento;
  expediente?: Expediente | undefined;
  coincidencia: "titulo" | "codigo" | "persona" | "metadato" | "ocr" | "filtro";
  fragmento?: string | undefined;
}

export const CRITERIOS_VACIOS: CriteriosBusqueda = {
  texto: "",
  tipoDocumentalId: "",
  nodoClasificacionId: "",
  unidadId: "",
  clasificacion: "",
  estado: "",
  ubicacionId: "",
  etiqueta: "",
  desde: "",
  hasta: "",
  incluirOCR: true,
};

export function buscar(
  base: BaseSiged,
  criterios: CriteriosBusqueda,
  visibles: Documento[],
): ResultadoBusqueda[] {
  const texto = criterios.texto.trim().toLowerCase();
  const nodos = new Map(base.clasificacion.map((n) => [n.id, n]));
  const expedientes = new Map(base.expedientes.map((e) => [e.id, e]));
  const metadatosPorDoc = new Map<string, string[]>();
  for (const valor of base.valoresMetadato) {
    const lista = metadatosPorDoc.get(valor.documentoId) ?? [];
    lista.push(valor.valor);
    metadatosPorDoc.set(valor.documentoId, lista);
  }

  const descendientesUbicacion = new Set<string>();
  if (criterios.ubicacionId && criterios.ubicacionId !== "sin-ubicacion") {
    descendientesUbicacion.add(criterios.ubicacionId);
    let creció = true;
    while (creció) {
      creció = false;
      for (const ubicacion of base.ubicaciones) {
        if (
          ubicacion.padreId &&
          descendientesUbicacion.has(ubicacion.padreId) &&
          !descendientesUbicacion.has(ubicacion.id)
        ) {
          descendientesUbicacion.add(ubicacion.id);
          creció = true;
        }
      }
    }
  }

  const resultados: ResultadoBusqueda[] = [];

  for (const documento of visibles) {
    if (criterios.tipoDocumentalId && documento.tipoDocumentalId !== criterios.tipoDocumentalId)
      continue;
    if (criterios.unidadId && documento.unidadId !== criterios.unidadId) continue;
    if (criterios.clasificacion && documento.clasificacion !== criterios.clasificacion) continue;
    if (criterios.estado && documento.estado !== criterios.estado) continue;
    if (criterios.etiqueta && !documento.etiquetas.includes(criterios.etiqueta)) continue;
    if (criterios.desde && documento.fechaDocumento < criterios.desde) continue;
    if (criterios.hasta && documento.fechaDocumento > `${criterios.hasta}T23:59:59.999Z`) continue;

    if (criterios.ubicacionId === "sin-ubicacion" && documento.ubicacionId) continue;
    if (
      criterios.ubicacionId &&
      criterios.ubicacionId !== "sin-ubicacion" &&
      (!documento.ubicacionId || !descendientesUbicacion.has(documento.ubicacionId))
    ) {
      continue;
    }

    if (criterios.nodoClasificacionId) {
      let coincide = false;
      let actual = documento.nodoClasificacionId
        ? nodos.get(documento.nodoClasificacionId)
        : undefined;
      while (actual) {
        if (actual.id === criterios.nodoClasificacionId) {
          coincide = true;
          break;
        }
        actual = actual.padreId ? nodos.get(actual.padreId) : undefined;
      }
      if (!coincide) continue;
    }

    const expediente = documento.expedienteId ? expedientes.get(documento.expedienteId) : undefined;

    if (!texto) {
      resultados.push({ documento, expediente, coincidencia: "filtro" });
      continue;
    }

    if (documento.codigo.toLowerCase().includes(texto)) {
      resultados.push({ documento, expediente, coincidencia: "codigo" });
      continue;
    }
    if (
      documento.titulo.toLowerCase().includes(texto) ||
      documento.descripcion.toLowerCase().includes(texto)
    ) {
      resultados.push({ documento, expediente, coincidencia: "titulo" });
      continue;
    }
    if (
      expediente &&
      [
        expediente.codigo,
        expediente.personaNombre ?? "",
        expediente.personaIdentidad ?? "",
        expediente.personaRtn ?? "",
        expediente.numeroAfiliado ?? "",
        expediente.titulo,
      ]
        .join(" ")
        .toLowerCase()
        .includes(texto)
    ) {
      resultados.push({ documento, expediente, coincidencia: "persona" });
      continue;
    }
    const metadatos = metadatosPorDoc.get(documento.id) ?? [];
    if (metadatos.some((v) => v.toLowerCase().includes(texto))) {
      resultados.push({ documento, expediente, coincidencia: "metadato" });
      continue;
    }
    if (criterios.incluirOCR && documento.textoOCR) {
      const indice = documento.textoOCR.toLowerCase().indexOf(texto);
      if (indice >= 0) {
        resultados.push({
          documento,
          expediente,
          coincidencia: "ocr",
          fragmento: documento.textoOCR.slice(Math.max(0, indice - 60), indice + 90).trim(),
        });
      }
    }
  }

  return resultados;
}

// ---------------------------------------------------------------------------
// Actividad reciente
// ---------------------------------------------------------------------------

export function actividadReciente(base: BaseSiged, cantidad = 12) {
  return base.auditoria.slice(0, cantidad);
}

// ---------------------------------------------------------------------------
// Auxiliares de presentación
// ---------------------------------------------------------------------------

export function nombreTipoDocumental(base: BaseSiged, id: string | undefined): string {
  return base.tiposDocumentales.find((t) => t.id === id)?.nombre ?? "—";
}

export function nombreUnidad(base: BaseSiged, id: string | undefined): string {
  return base.unidades.find((u) => u.id === id)?.nombre ?? "—";
}

export function nombrePerfil(base: BaseSiged, id: string | undefined): string {
  return base.perfiles.find((p) => p.id === id)?.nombre ?? "—";
}

export function nombreNodo(base: BaseSiged, id: string | undefined): string {
  return base.clasificacion.find((n) => n.id === id)?.nombre ?? "—";
}

export function nombreTipoExpediente(base: BaseSiged, id: string | undefined): string {
  return base.tiposExpediente.find((t) => t.id === id)?.nombre ?? "—";
}

export function codigoUbicacion(base: BaseSiged, id: string | undefined): string {
  return base.ubicaciones.find((u) => u.id === id)?.codigoCompleto ?? "Sin ubicación";
}

export type { Clasificacion, EstadoDocumento };
