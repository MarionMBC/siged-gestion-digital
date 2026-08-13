/**
 * SIGED — capa de acceso a datos.
 *
 * Único punto por el que la aplicación lee o escribe. Tres responsabilidades,
 * en este orden y sin excepciones:
 *
 *   1. AUTORIZAR   — se consulta `permisos.ts` antes de tocar nada. La UI no
 *                    decide: aunque un botón se muestre por error, la operación
 *                    se rechaza igual y el intento queda auditado.
 *   2. EJECUTAR    — a través de un driver de almacenamiento intercambiable.
 *   3. AUDITAR     — toda escritura y toda lectura sensible deja evento.
 *
 * El driver actual (`driverLocal`) mantiene la base en memoria y la persiste en
 * localStorage. Conectar un backend real es implementar `DriverAlmacen` contra
 * Supabase/Lovable Cloud: ni las pantallas ni las reglas de autorización de
 * este archivo cambian. Las comprobaciones de `autorizar()` y
 * `visible*()` son el espejo exacto de las políticas RLS que deben crearse
 * del lado del servidor — aquí protegen la demo, allá protegerán los datos.
 */

import { alcanzaClasificacion, puede, ROLES, type Accion, type Modulo } from "./permisos";
import type {
  AccionAuditoria,
  BaseSiged,
  Clasificacion,
  ClaveRol,
  CriteriosBusqueda,
  Documento,
  EventoAuditoria,
  Expediente,
  IdOrganizacion,
  Notificacion,
  RevisionCalidad,
} from "./modelo";
import { calcularCompletitud, crearBaseInicial } from "./semilla";
import { ORG_ID } from "./semilla-configuracion";

// ---------------------------------------------------------------------------
// Contexto de ejecución (el equivalente a auth.uid() + claims)
// ---------------------------------------------------------------------------

export interface Contexto {
  organizacionId: IdOrganizacion;
  perfilId: string;
  usuarioNombre: string;
  rol: ClaveRol;
  unidadId?: string | undefined;
  ip: string;
  dispositivo: string;
}

export class ErrorAutorizacion extends Error {
  constructor(public readonly detalle: string) {
    super(detalle);
    this.name = "ErrorAutorizacion";
  }
}

// ---------------------------------------------------------------------------
// Driver de almacenamiento
// ---------------------------------------------------------------------------

export interface DriverAlmacen {
  leer(): BaseSiged;
  escribir(base: BaseSiged): void;
  reiniciar(): BaseSiged;
}

const CLAVE_PERSISTENCIA = "siged-base-v1";

function crearDriverLocal(): DriverAlmacen {
  let base: BaseSiged = crearBaseInicial();

  return {
    leer: () => base,
    escribir: (siguiente) => {
      base = siguiente;
      if (typeof window === "undefined") return;
      try {
        window.localStorage.setItem(CLAVE_PERSISTENCIA, JSON.stringify(siguiente));
      } catch {
        // Cuota llena o almacenamiento bloqueado: la sesión sigue en memoria.
      }
    },
    reiniciar: () => {
      base = crearBaseInicial();
      if (typeof window !== "undefined") {
        try {
          window.localStorage.removeItem(CLAVE_PERSISTENCIA);
        } catch {
          /* nada que hacer */
        }
      }
      return base;
    },
  };
}

let driver: DriverAlmacen = crearDriverLocal();

/** Punto de inyección para el driver de backend cuando exista. */
export function usarDriver(nuevo: DriverAlmacen) {
  driver = nuevo;
}

/**
 * Recupera el estado persistido. Se llama DESPUÉS del montaje para no romper
 * la hidratación: el render del servidor y el primer render del cliente
 * comparten siempre la semilla determinística.
 */
export function rehidratar(): BaseSiged | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const crudo = window.localStorage.getItem(CLAVE_PERSISTENCIA);
    if (!crudo) return undefined;
    const base = JSON.parse(crudo) as BaseSiged;
    if (!base.documentos || !base.expedientes) return undefined;
    driver.escribir(base);
    return base;
  } catch {
    return undefined;
  }
}

export function reiniciarBase(): BaseSiged {
  return driver.reiniciar();
}

export function leerBase(): BaseSiged {
  return driver.leer();
}

// ---------------------------------------------------------------------------
// Autorización
// ---------------------------------------------------------------------------

let contador = 0;
function nuevoId(prefijo: string): string {
  contador += 1;
  return `${prefijo}-${Date.now().toString(36)}${contador.toString(36)}`;
}

function registrar(
  base: BaseSiged,
  ctx: Contexto,
  accion: AccionAuditoria,
  entidad: string,
  entidadId: string,
  modulo: string,
  contexto: string,
  resultado: EventoAuditoria["resultado"] = "exitoso",
  antes?: Record<string, string>,
  despues?: Record<string, string>,
): BaseSiged {
  const evento: EventoAuditoria = {
    id: nuevoId("aud"),
    organizacionId: ctx.organizacionId,
    fecha: new Date().toISOString(),
    perfilId: ctx.perfilId,
    usuarioNombre: ctx.usuarioNombre,
    rol: ctx.rol,
    accion,
    entidad,
    entidadId,
    modulo,
    contexto,
    resultado,
    ip: ctx.ip,
    dispositivo: ctx.dispositivo,
    antes,
    despues,
  };
  return { ...base, auditoria: [evento, ...base.auditoria] };
}

/** Comprueba el permiso y, si falla, audita el intento antes de rechazar. */
function autorizar(ctx: Contexto, modulo: Modulo, accion: Accion, contexto: string): void {
  if (puede(ctx.rol, modulo, accion)) return;
  const base = registrar(
    driver.leer(),
    ctx,
    "denegado",
    "Módulo",
    modulo,
    modulo,
    `${contexto} — permiso insuficiente (${ROLES[ctx.rol].nombre}).`,
    "denegado",
  );
  driver.escribir(base);
  throw new ErrorAutorizacion(
    `El rol ${ROLES[ctx.rol].nombre} no tiene permiso para ${accion} en ${modulo}.`,
  );
}

/**
 * Registra el intento de entrar a un módulo sin permiso. La navegación no pasa
 * por `autorizar()` — no ejecuta ninguna operación —, así que sin esto el
 * acceso denegado por URL no dejaría rastro.
 */
export function registrarAccesoDenegado(ctx: Contexto, modulo: Modulo): void {
  driver.escribir(
    registrar(
      driver.leer(),
      ctx,
      "denegado",
      "Módulo",
      modulo,
      modulo,
      `Intento de acceso al módulo sin permiso (${ROLES[ctx.rol].nombre}).`,
      "denegado",
    ),
  );
}

function mismaOrganizacion<T extends { organizacionId: string }>(ctx: Contexto, fila: T): boolean {
  return fila.organizacionId === ctx.organizacionId;
}

function dentroDeSuAmbito(ctx: Contexto, unidadId?: string): boolean {
  if (!ROLES[ctx.rol].limitadoASuUnidad) return true;
  if (!unidadId) return true;
  return unidadId === ctx.unidadId;
}

export function visibleDocumento(ctx: Contexto, documento: Documento): boolean {
  return (
    mismaOrganizacion(ctx, documento) &&
    alcanzaClasificacion(ctx.rol, documento.clasificacion) &&
    dentroDeSuAmbito(ctx, documento.unidadId)
  );
}

export function visibleExpediente(ctx: Contexto, expediente: Expediente): boolean {
  return (
    mismaOrganizacion(ctx, expediente) &&
    alcanzaClasificacion(ctx.rol, expediente.clasificacion) &&
    dentroDeSuAmbito(ctx, expediente.unidadId)
  );
}

// ---------------------------------------------------------------------------
// Lecturas
// ---------------------------------------------------------------------------

export function documentosVisibles(ctx: Contexto): Documento[] {
  return driver.leer().documentos.filter((d) => visibleDocumento(ctx, d));
}

export function expedientesVisibles(ctx: Contexto): Expediente[] {
  return driver.leer().expedientes.filter((e) => visibleExpediente(ctx, e));
}

/** Apertura de un documento: si es sensible, deja rastro de la consulta. */
export function abrirDocumento(ctx: Contexto, id: string): Documento | undefined {
  const base = driver.leer();
  const documento = base.documentos.find((d) => d.id === id);
  if (!documento) return undefined;
  if (!visibleDocumento(ctx, documento)) {
    driver.escribir(
      registrar(
        base,
        ctx,
        "denegado",
        "Documento",
        id,
        "Documentos",
        `Intento de apertura de documento ${documento.clasificacion}.`,
        "denegado",
      ),
    );
    throw new ErrorAutorizacion("El documento excede la clasificación autorizada para su rol.");
  }
  if (documento.clasificacion === "confidencial" || documento.clasificacion === "reservado") {
    driver.escribir(
      registrar(
        base,
        ctx,
        "ver_sensible",
        "Documento",
        id,
        "Documentos",
        `Consulta de documento ${documento.clasificacion} ${documento.codigo}.`,
      ),
    );
  }
  return documento;
}

// ---------------------------------------------------------------------------
// Escrituras — expedientes
// ---------------------------------------------------------------------------

function recalcularExpediente(base: BaseSiged, expedienteId: string): BaseSiged {
  const expediente = base.expedientes.find((e) => e.id === expedienteId);
  if (!expediente) return base;
  const completitud = calcularCompletitud(expediente, base.requisitos, base.expedienteDocumentos);
  return {
    ...base,
    expedientes: base.expedientes.map((e) =>
      e.id === expedienteId ? { ...e, completitud, actualizadoEn: new Date().toISOString() } : e,
    ),
  };
}

export function crearExpediente(
  ctx: Contexto,
  datos: Omit<Expediente, "id" | "organizacionId" | "completitud" | "actualizadoEn" | "creadoPor">,
): Expediente {
  autorizar(ctx, "expedientes", "crear", "Creación de expediente");
  const base = driver.leer();
  const correlativo = base.expedientes.length + 1;
  const expediente: Expediente = {
    ...datos,
    id: nuevoId("exp"),
    organizacionId: ctx.organizacionId,
    codigo: datos.codigo || `EXP-2026-${String(correlativo).padStart(4, "0")}`,
    completitud: 0,
    creadoPor: ctx.perfilId,
    actualizadoEn: new Date().toISOString(),
  };
  const conExpediente: BaseSiged = { ...base, expedientes: [expediente, ...base.expedientes] };
  driver.escribir(
    registrar(
      conExpediente,
      ctx,
      "crear",
      "Expediente",
      expediente.id,
      "Expedientes",
      `Apertura del expediente ${expediente.codigo}.`,
    ),
  );
  return expediente;
}

export function actualizarExpediente(
  ctx: Contexto,
  id: string,
  cambios: Partial<Expediente>,
): void {
  autorizar(ctx, "expedientes", "editar", "Edición de expediente");
  const base = driver.leer();
  const previo = base.expedientes.find((e) => e.id === id);
  if (!previo) return;
  const siguiente: BaseSiged = {
    ...base,
    expedientes: base.expedientes.map((e) =>
      e.id === id ? { ...e, ...cambios, actualizadoEn: new Date().toISOString() } : e,
    ),
  };
  const cambioClasificacion =
    cambios.clasificacion && cambios.clasificacion !== previo.clasificacion;
  driver.escribir(
    registrar(
      siguiente,
      ctx,
      cambioClasificacion ? "cambiar_clasificacion" : "editar",
      "Expediente",
      id,
      "Expedientes",
      cambioClasificacion
        ? `Clasificación de ${previo.clasificacion} a ${cambios.clasificacion}.`
        : `Actualización del expediente ${previo.codigo}.`,
      "exitoso",
      { estado: previo.estado, clasificacion: previo.clasificacion },
      {
        estado: cambios.estado ?? previo.estado,
        clasificacion: cambios.clasificacion ?? previo.clasificacion,
      },
    ),
  );
}

export function asociarDocumento(
  ctx: Contexto,
  expedienteId: string,
  documentoId: string,
  requisitoId?: string,
): void {
  autorizar(ctx, "expedientes", "editar", "Asociación de documento a expediente");
  const base = driver.leer();
  if (
    base.expedienteDocumentos.some(
      (v) => v.expedienteId === expedienteId && v.documentoId === documentoId,
    )
  ) {
    return;
  }
  const conVinculo: BaseSiged = {
    ...base,
    expedienteDocumentos: [
      {
        id: nuevoId("ed"),
        organizacionId: ctx.organizacionId,
        expedienteId,
        documentoId,
        requisitoId,
        agregadoPor: ctx.perfilId,
        agregadoEn: new Date().toISOString(),
      },
      ...base.expedienteDocumentos,
    ],
    documentos: base.documentos.map((d) => (d.id === documentoId ? { ...d, expedienteId } : d)),
  };
  driver.escribir(
    registrar(
      recalcularExpediente(conVinculo, expedienteId),
      ctx,
      "editar",
      "Expediente",
      expedienteId,
      "Expedientes",
      `Documento ${documentoId} asociado al expediente.`,
    ),
  );
}

export function desasociarDocumento(
  ctx: Contexto,
  expedienteId: string,
  documentoId: string,
): void {
  autorizar(ctx, "expedientes", "editar", "Desasociación de documento");
  const base = driver.leer();
  const sinVinculo: BaseSiged = {
    ...base,
    expedienteDocumentos: base.expedienteDocumentos.filter(
      (v) => !(v.expedienteId === expedienteId && v.documentoId === documentoId),
    ),
    documentos: base.documentos.map((d) =>
      d.id === documentoId ? { ...d, expedienteId: undefined } : d,
    ),
  };
  driver.escribir(
    registrar(
      recalcularExpediente(sinVinculo, expedienteId),
      ctx,
      "editar",
      "Expediente",
      expedienteId,
      "Expedientes",
      `Documento ${documentoId} retirado del expediente.`,
    ),
  );
}

// ---------------------------------------------------------------------------
// Escrituras — documentos
// ---------------------------------------------------------------------------

export function crearDocumento(
  ctx: Contexto,
  datos: Omit<Documento, "id" | "organizacionId" | "versionActual" | "actualizadoEn">,
): Documento {
  autorizar(ctx, "documentos", "crear", "Carga de documento");
  const base = driver.leer();
  const id = nuevoId("doc");
  const documento: Documento = {
    ...datos,
    id,
    organizacionId: ctx.organizacionId,
    versionActual: 1,
    actualizadoEn: new Date().toISOString(),
  };
  let siguiente: BaseSiged = {
    ...base,
    documentos: [documento, ...base.documentos],
    versiones: [
      {
        id: nuevoId("ver"),
        organizacionId: ctx.organizacionId,
        documentoId: id,
        version: 1,
        rutaArchivo: documento.rutaArchivo,
        checksum: documento.checksum,
        tamanoKB: documento.tamanoKB,
        paginas: documento.paginas,
        motivo: "Carga inicial.",
        observaciones: "",
        creadaPor: ctx.perfilId,
        creadaEn: new Date().toISOString(),
      },
      ...base.versiones,
    ],
  };
  if (documento.expedienteId) {
    siguiente = {
      ...siguiente,
      expedienteDocumentos: [
        {
          id: nuevoId("ed"),
          organizacionId: ctx.organizacionId,
          expedienteId: documento.expedienteId,
          documentoId: id,
          requisitoId: base.requisitos.find(
            (r) =>
              r.tipoDocumentalId === documento.tipoDocumentalId &&
              r.tipoExpedienteId ===
                base.expedientes.find((e) => e.id === documento.expedienteId)?.tipoExpedienteId,
          )?.id,
          agregadoPor: ctx.perfilId,
          agregadoEn: new Date().toISOString(),
        },
        ...siguiente.expedienteDocumentos,
      ],
    };
    siguiente = recalcularExpediente(siguiente, documento.expedienteId);
  }
  driver.escribir(
    registrar(
      siguiente,
      ctx,
      "crear",
      "Documento",
      id,
      "Documentos",
      `Carga del documento ${documento.codigo}.`,
    ),
  );
  return documento;
}

export function actualizarDocumento(ctx: Contexto, id: string, cambios: Partial<Documento>): void {
  autorizar(ctx, "documentos", "editar", "Edición de documento");
  const base = driver.leer();
  const previo = base.documentos.find((d) => d.id === id);
  if (!previo) return;
  const siguiente: BaseSiged = {
    ...base,
    documentos: base.documentos.map((d) =>
      d.id === id ? { ...d, ...cambios, actualizadoEn: new Date().toISOString() } : d,
    ),
  };
  const cambioClasificacion =
    cambios.clasificacion !== undefined && cambios.clasificacion !== previo.clasificacion;
  const cambioUbicacion =
    cambios.ubicacionId !== undefined && cambios.ubicacionId !== previo.ubicacionId;
  driver.escribir(
    registrar(
      siguiente,
      ctx,
      cambioClasificacion ? "cambiar_clasificacion" : cambioUbicacion ? "mover" : "editar",
      "Documento",
      id,
      "Documentos",
      cambioClasificacion
        ? `Clasificación de ${previo.clasificacion} a ${cambios.clasificacion}.`
        : cambioUbicacion
          ? "Cambio de ubicación física del original."
          : `Actualización de metadatos de ${previo.codigo}.`,
      "exitoso",
      { clasificacion: previo.clasificacion, ubicacion: previo.ubicacionId ?? "—" },
      {
        clasificacion: cambios.clasificacion ?? previo.clasificacion,
        ubicacion: cambios.ubicacionId ?? previo.ubicacionId ?? "—",
      },
    ),
  );
}

export function guardarMetadatos(
  ctx: Contexto,
  documentoId: string,
  valores: Record<string, string>,
): void {
  autorizar(ctx, "documentos", "editar", "Edición de metadatos");
  const base = driver.leer();
  const otros = base.valoresMetadato.filter((v) => v.documentoId !== documentoId);
  const nuevos = Object.entries(valores)
    .filter(([, valor]) => valor !== "")
    .map(([definicionId, valor]) => ({
      id: `vm-${documentoId}-${definicionId}`,
      organizacionId: ctx.organizacionId,
      documentoId,
      definicionId,
      valor,
    }));
  driver.escribir(
    registrar(
      { ...base, valoresMetadato: [...otros, ...nuevos] },
      ctx,
      "editar",
      "Documento",
      documentoId,
      "Documentos",
      "Actualización de metadatos indexados.",
    ),
  );
}

export function nuevaVersion(
  ctx: Contexto,
  documentoId: string,
  datos: { motivo: string; observaciones: string; paginas: number; tamanoKB: number },
): void {
  autorizar(ctx, "documentos", "editar", "Registro de nueva versión");
  const base = driver.leer();
  const documento = base.documentos.find((d) => d.id === documentoId);
  if (!documento) return;
  const version = documento.versionActual + 1;
  const ruta = documento.rutaArchivo.replace(/v\d+\.(\w+)$/, `v${version}.$1`);
  const siguiente: BaseSiged = {
    ...base,
    documentos: base.documentos.map((d) =>
      d.id === documentoId
        ? {
            ...d,
            versionActual: version,
            rutaArchivo: ruta,
            paginas: datos.paginas,
            tamanoKB: datos.tamanoKB,
            actualizadoEn: new Date().toISOString(),
          }
        : d,
    ),
    versiones: [
      {
        id: nuevoId("ver"),
        organizacionId: ctx.organizacionId,
        documentoId,
        version,
        rutaArchivo: ruta,
        checksum: `sha256:${nuevoId("h").slice(-16)}`,
        tamanoKB: datos.tamanoKB,
        paginas: datos.paginas,
        motivo: datos.motivo,
        observaciones: datos.observaciones,
        creadaPor: ctx.perfilId,
        creadaEn: new Date().toISOString(),
      },
      ...base.versiones,
    ],
  };
  driver.escribir(
    registrar(
      siguiente,
      ctx,
      "nueva_version",
      "Documento",
      documentoId,
      "Documentos",
      `Alta de la versión v${version}: ${datos.motivo}`,
    ),
  );
}

export function registrarDescarga(ctx: Contexto, documentoId: string): void {
  const base = driver.leer();
  const documento = base.documentos.find((d) => d.id === documentoId);
  if (!documento || !visibleDocumento(ctx, documento)) {
    throw new ErrorAutorizacion("Descarga no autorizada para su rol.");
  }
  driver.escribir(
    registrar(
      base,
      ctx,
      "descargar",
      "Documento",
      documentoId,
      "Documentos",
      `Descarga de ${documento.codigo} (URL firmada de un solo uso).`,
    ),
  );
}

// ---------------------------------------------------------------------------
// Control de calidad
// ---------------------------------------------------------------------------

export function revisarCalidad(
  ctx: Contexto,
  documentoId: string,
  resultado: RevisionCalidad["resultado"],
  criterios: RevisionCalidad["criterios"],
  motivo: string,
): void {
  autorizar(ctx, "calidad", "editar", "Revisión de control de calidad");
  if (resultado !== "aprobado" && motivo.trim() === "") {
    throw new Error("El motivo es obligatorio al rechazar o solicitar corrección.");
  }
  const base = driver.leer();
  const estado =
    resultado === "aprobado" ? "validado" : resultado === "rechazado" ? "rechazado" : "corregido";

  const notificacion: Notificacion = {
    id: nuevoId("not"),
    organizacionId: ctx.organizacionId,
    tipo:
      resultado === "aprobado"
        ? "documento_aprobado"
        : resultado === "rechazado"
          ? "documento_rechazado"
          : "correccion_solicitada",
    titulo:
      resultado === "aprobado"
        ? "Documento aprobado"
        : resultado === "rechazado"
          ? "Documento rechazado"
          : "Corrección solicitada",
    descripcion: motivo || "Revisión de control de calidad completada.",
    ruta: `/documentos/${documentoId}`,
    leida: false,
    creadaEn: new Date().toISOString(),
  };

  const siguiente: BaseSiged = {
    ...base,
    documentos: base.documentos.map((d) =>
      d.id === documentoId
        ? { ...d, estado, observaciones: motivo, actualizadoEn: new Date().toISOString() }
        : d,
    ),
    revisiones: [
      {
        id: nuevoId("qc"),
        organizacionId: ctx.organizacionId,
        documentoId,
        revisorId: ctx.perfilId,
        resultado,
        criterios,
        motivo,
        revisadaEn: new Date().toISOString(),
      },
      ...base.revisiones,
    ],
    notificaciones: [notificacion, ...base.notificaciones],
  };

  driver.escribir(
    registrar(
      siguiente,
      ctx,
      resultado === "aprobado" ? "aprobar" : "rechazar",
      "Documento",
      documentoId,
      "Control de calidad",
      motivo || "Documento aprobado en control de calidad.",
    ),
  );
}

export function enviarAControlCalidad(ctx: Contexto, documentoId: string): void {
  autorizar(ctx, "documentos", "editar", "Envío a control de calidad");
  const base = driver.leer();
  driver.escribir(
    registrar(
      {
        ...base,
        documentos: base.documentos.map((d) =>
          d.id === documentoId ? { ...d, estado: "pendiente_qc" as const } : d,
        ),
      },
      ctx,
      "editar",
      "Documento",
      documentoId,
      "Documentos",
      "Documento enviado a control de calidad.",
    ),
  );
}

// ---------------------------------------------------------------------------
// Digitalización
// ---------------------------------------------------------------------------

const SECUENCIA_LOTE = [
  "recibido",
  "preparacion",
  "digitalizado",
  "pendiente_indexacion",
  "indexado",
  "pendiente_qc",
  "validado",
  "archivado",
] as const;

export function crearLote(
  ctx: Contexto,
  datos: Omit<BaseSiged["lotes"][number], "id" | "organizacionId" | "estado" | "actualizadoEn">,
): void {
  autorizar(ctx, "digitalizacion", "crear", "Creación de lote");
  const base = driver.leer();
  const lote = {
    ...datos,
    id: nuevoId("lot"),
    organizacionId: ctx.organizacionId,
    estado: "recibido" as const,
    actualizadoEn: new Date().toISOString(),
  };
  driver.escribir(
    registrar(
      { ...base, lotes: [lote, ...base.lotes] },
      ctx,
      "crear",
      "Lote",
      lote.id,
      "Digitalización",
      `Apertura del lote ${lote.codigo}.`,
    ),
  );
}

export function avanzarLote(ctx: Contexto, loteId: string): void {
  autorizar(ctx, "digitalizacion", "editar", "Avance de lote");
  const base = driver.leer();
  const lote = base.lotes.find((l) => l.id === loteId);
  if (!lote) return;
  const indice = SECUENCIA_LOTE.indexOf(lote.estado as (typeof SECUENCIA_LOTE)[number]);
  const siguienteEstado = SECUENCIA_LOTE[Math.min(indice + 1, SECUENCIA_LOTE.length - 1)]!;
  let siguiente: BaseSiged = {
    ...base,
    lotes: base.lotes.map((l) =>
      l.id === loteId
        ? { ...l, estado: siguienteEstado, actualizadoEn: new Date().toISOString() }
        : l,
    ),
  };
  if (siguienteEstado === "archivado") {
    siguiente = {
      ...siguiente,
      notificaciones: [
        {
          id: nuevoId("not"),
          organizacionId: ctx.organizacionId,
          tipo: "lote_terminado",
          titulo: `Lote terminado: ${lote.codigo}`,
          descripcion: "El lote completó su recorrido y quedó archivado.",
          ruta: `/digitalizacion/${loteId}`,
          leida: false,
          creadaEn: new Date().toISOString(),
        },
        ...siguiente.notificaciones,
      ],
    };
  }
  driver.escribir(
    registrar(
      siguiente,
      ctx,
      "editar",
      "Lote",
      loteId,
      "Digitalización",
      `Lote ${lote.codigo} movido a ${siguienteEstado}.`,
    ),
  );
}

// ---------------------------------------------------------------------------
// Préstamos y movimientos
// ---------------------------------------------------------------------------

export function crearMovimiento(
  ctx: Contexto,
  datos: Omit<
    BaseSiged["movimientos"][number],
    "id" | "organizacionId" | "estado" | "fechaSolicitud"
  >,
): void {
  autorizar(ctx, "prestamos", "crear", "Solicitud de préstamo");
  const base = driver.leer();
  const movimiento = {
    ...datos,
    id: nuevoId("mov"),
    organizacionId: ctx.organizacionId,
    estado: "solicitado" as const,
    fechaSolicitud: new Date().toISOString(),
  };
  driver.escribir(
    registrar(
      { ...base, movimientos: [movimiento, ...base.movimientos] },
      ctx,
      "prestar",
      "Movimiento",
      movimiento.id,
      "Préstamos",
      `Solicitud de préstamo de ${movimiento.objetoDescripcion}.`,
    ),
  );
}

export function cambiarEstadoMovimiento(
  ctx: Contexto,
  id: string,
  estado: BaseSiged["movimientos"][number]["estado"],
): void {
  autorizar(ctx, "prestamos", "editar", "Cambio de estado de préstamo");
  const base = driver.leer();
  const previo = base.movimientos.find((m) => m.id === id);
  if (!previo) return;
  const ahora = new Date().toISOString();
  driver.escribir(
    registrar(
      {
        ...base,
        movimientos: base.movimientos.map((m) =>
          m.id !== id
            ? m
            : {
                ...m,
                estado,
                fechaSalida: estado === "entregado" ? ahora : m.fechaSalida,
                fechaDevolucion: estado === "devuelto" ? ahora : m.fechaDevolucion,
              },
        ),
      },
      ctx,
      estado === "devuelto" ? "devolver" : "prestar",
      "Movimiento",
      id,
      "Préstamos",
      `Movimiento de ${previo.objetoDescripcion} en estado ${estado}.`,
      "exitoso",
      { estado: previo.estado },
      { estado },
    ),
  );
}

// ---------------------------------------------------------------------------
// Catálogos y administración (CRUD genérico auditado)
// ---------------------------------------------------------------------------

type TablasAdministrables =
  | "clasificacion"
  | "tiposDocumentales"
  | "definicionesCampo"
  | "reglasRetencion"
  | "tiposExpediente"
  | "requisitos"
  | "ubicaciones"
  | "etiquetas"
  | "unidades";

const MODULO_DE_TABLA: Record<TablasAdministrables, Modulo> = {
  clasificacion: "catalogo",
  tiposDocumentales: "catalogo",
  definicionesCampo: "administracion",
  reglasRetencion: "retencion",
  tiposExpediente: "administracion",
  requisitos: "administracion",
  ubicaciones: "archivo",
  etiquetas: "catalogo",
  unidades: "administracion",
};

export function crearRegistro<T extends TablasAdministrables>(
  ctx: Contexto,
  tabla: T,
  registro: Omit<BaseSiged[T][number], "id" | "organizacionId">,
): void {
  autorizar(ctx, MODULO_DE_TABLA[tabla], "crear", `Alta en ${tabla}`);
  const base = driver.leer();
  const fila = {
    ...registro,
    id: nuevoId(tabla.slice(0, 3)),
    organizacionId: ctx.organizacionId,
  } as BaseSiged[T][number];
  driver.escribir(
    registrar(
      { ...base, [tabla]: [...(base[tabla] as unknown[]), fila] } as BaseSiged,
      ctx,
      "crear",
      tabla,
      (fila as { id: string }).id,
      MODULO_DE_TABLA[tabla],
      `Alta de registro en ${tabla}.`,
    ),
  );
}

export function actualizarRegistro<T extends TablasAdministrables>(
  ctx: Contexto,
  tabla: T,
  id: string,
  cambios: Partial<BaseSiged[T][number]>,
): void {
  autorizar(ctx, MODULO_DE_TABLA[tabla], "editar", `Edición en ${tabla}`);
  const base = driver.leer();
  const filas = (base[tabla] as Array<{ id: string }>).map((f) =>
    f.id === id ? { ...f, ...cambios } : f,
  );
  driver.escribir(
    registrar(
      { ...base, [tabla]: filas } as BaseSiged,
      ctx,
      "editar",
      tabla,
      id,
      MODULO_DE_TABLA[tabla],
      `Edición de registro en ${tabla}.`,
    ),
  );
}

// ---------------------------------------------------------------------------
// Usuarios y configuración
// ---------------------------------------------------------------------------

export function actualizarPerfil(
  ctx: Contexto,
  perfilId: string,
  cambios: Partial<BaseSiged["perfiles"][number]>,
): void {
  autorizar(ctx, "administracion", "editar", "Edición de usuario");
  const base = driver.leer();
  driver.escribir(
    registrar(
      {
        ...base,
        perfiles: base.perfiles.map((p) => (p.id === perfilId ? { ...p, ...cambios } : p)),
      },
      ctx,
      "editar",
      "Perfil",
      perfilId,
      "Administración",
      "Actualización de cuenta de usuario.",
    ),
  );
}

export function cambiarRol(ctx: Contexto, perfilId: string, rol: ClaveRol): void {
  autorizar(ctx, "administracion", "administrar", "Cambio de rol");
  const base = driver.leer();
  const previa = base.asignaciones.find((a) => a.perfilId === perfilId);
  driver.escribir(
    registrar(
      {
        ...base,
        asignaciones: base.asignaciones.map((a) => (a.perfilId === perfilId ? { ...a, rol } : a)),
      },
      ctx,
      "cambiar_permisos",
      "Perfil",
      perfilId,
      "Administración",
      `Cambio de rol a ${ROLES[rol].nombre}.`,
      "exitoso",
      { rol: previa?.rol ?? "—" },
      { rol },
    ),
  );
}

export function actualizarConfiguracion(
  ctx: Contexto,
  cambios: Partial<BaseSiged["configuraciones"][number]>,
): void {
  autorizar(ctx, "configuracion", "editar", "Cambio de configuración institucional");
  const base = driver.leer();
  driver.escribir(
    registrar(
      {
        ...base,
        configuraciones: base.configuraciones.map((c) =>
          c.organizacionId === ctx.organizacionId ? { ...c, ...cambios } : c,
        ),
      },
      ctx,
      "editar",
      "Configuración",
      ctx.organizacionId,
      "Configuración",
      "Actualización de la configuración institucional.",
    ),
  );
}

export function actualizarOrganizacion(
  ctx: Contexto,
  cambios: Partial<BaseSiged["organizaciones"][number]>,
): void {
  autorizar(ctx, "configuracion", "editar", "Cambio de datos de la institución");
  const base = driver.leer();
  driver.escribir(
    registrar(
      {
        ...base,
        organizaciones: base.organizaciones.map((o) =>
          o.id === ctx.organizacionId ? { ...o, ...cambios } : o,
        ),
      },
      ctx,
      "editar",
      "Organización",
      ctx.organizacionId,
      "Configuración",
      "Actualización de los datos de la institución.",
    ),
  );
}

// ---------------------------------------------------------------------------
// Notificaciones y búsquedas guardadas
// ---------------------------------------------------------------------------

export function marcarNotificacion(id: string, leida = true): void {
  const base = driver.leer();
  driver.escribir({
    ...base,
    notificaciones: base.notificaciones.map((n) => (n.id === id ? { ...n, leida } : n)),
  });
}

export function marcarTodasLeidas(): void {
  const base = driver.leer();
  driver.escribir({
    ...base,
    notificaciones: base.notificaciones.map((n) => ({ ...n, leida: true })),
  });
}

export function guardarBusqueda(ctx: Contexto, nombre: string, criterios: CriteriosBusqueda): void {
  const base = driver.leer();
  driver.escribir({
    ...base,
    busquedasGuardadas: [
      {
        id: nuevoId("bg"),
        organizacionId: ctx.organizacionId,
        perfilId: ctx.perfilId,
        nombre,
        criterios,
        creadaEn: new Date().toISOString(),
      },
      ...base.busquedasGuardadas,
    ],
  });
}

export function eliminarBusqueda(id: string): void {
  const base = driver.leer();
  driver.escribir({
    ...base,
    busquedasGuardadas: base.busquedasGuardadas.filter((b) => b.id !== id),
  });
}

// ---------------------------------------------------------------------------
// Retención
// ---------------------------------------------------------------------------

export function alternarBloqueoLegal(ctx: Contexto, reglaId: string, motivo: string): void {
  autorizar(ctx, "retencion", "administrar", "Bloqueo legal de serie documental");
  const base = driver.leer();
  const regla = base.reglasRetencion.find((r) => r.id === reglaId);
  if (!regla) return;
  const activar = !regla.bloqueoLegal;
  driver.escribir(
    registrar(
      {
        ...base,
        reglasRetencion: base.reglasRetencion.map((r) =>
          r.id === reglaId
            ? { ...r, bloqueoLegal: activar, motivoBloqueo: activar ? motivo : undefined }
            : r,
        ),
      },
      ctx,
      "cambiar_permisos",
      "ReglaRetencion",
      reglaId,
      "Retención",
      activar ? `Bloqueo legal activado: ${motivo}` : "Bloqueo legal liberado.",
    ),
  );
}

export const ORGANIZACION_POR_DEFECTO = ORG_ID;
export type { Clasificacion };
