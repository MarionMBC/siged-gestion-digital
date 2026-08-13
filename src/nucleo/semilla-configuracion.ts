/**
 * Configuración institucional inicial.
 *
 * TODO lo de este archivo es configuración editable desde la aplicación
 * (Administración y Configuración), no reglas de negocio. INPREMA es
 * únicamente el preset de arranque: cambiar de institución es sustituir estos
 * datos, sin tocar código.
 *
 * Las categorías, series y checklists son CONFIGURACIÓN DEMOSTRATIVA. No
 * constituyen el cuadro de clasificación documental oficial de ninguna
 * institución.
 */

import {
  type ConfiguracionOrg,
  type DefinicionCampo,
  type Etiqueta,
  type NodoClasificacion,
  type Organizacion,
  type Perfil,
  type AsignacionRol,
  type ReglaRetencion,
  type RequisitoTipoExpediente,
  type TipoDocumental,
  type TipoExpediente,
  type UbicacionArchivo,
  type UnidadOrganizativa,
  type NivelUbicacion,
  type ClaveRol,
} from "./modelo";
import { crearGenerador, entero, type Generador } from "@/data/aleatorio";

export const ORG_ID = "org-inprema";

export const ORGANIZACION: Organizacion = {
  id: ORG_ID,
  nombre: "Instituto Nacional de Previsión del Magisterio",
  siglas: "INPREMA",
  nombreCorto: "INPREMA",
  pais: "Honduras",
  sitioWeb: "https://inprema.gob.hn/",
  dominioCorreo: "inprema.gob.hn",
  activa: true,
  creadaEn: "2026-01-05T08:00:00.000Z",
};

export const CONFIGURACION: ConfiguracionOrg = {
  organizacionId: ORG_ID,
  nombreSistema: "SIGED",
  siglasSistema: "SIGED",
  descripcionSistema: "Sistema Integral de Gestión y Expediente Digital",
  monograma: "SG",
  colorPrimario: "hsl(217 91% 24%)",
  colorAcento: "hsl(38 92% 50%)",
  nomenclatura: {
    expediente: "Expediente",
    expedientePlural: "Expedientes",
    documento: "Documento",
    documentoPlural: "Documentos",
    persona: "Afiliado",
    unidad: "Gerencia",
  },
  nivelesUbicacion: [
    "sede",
    "edificio",
    "area",
    "deposito",
    "pasillo",
    "estanteria",
    "nivel",
    "caja",
    "carpeta",
  ],
  entornoDemostrativo: true,
  iaHabilitada: false,
  formatosPermitidos: ["PDF", "JPG", "JPEG", "PNG"],
  tamanoMaximoMB: 25,
};

// ---------------------------------------------------------------------------
// Unidades organizativas
// ---------------------------------------------------------------------------

const UNIDADES_BASE: Array<[string, string, string]> = [
  ["GBE", "Gerencia de Beneficios", "María Ejemplo López"],
  ["GRC", "Gerencia de Riesgos y Cumplimiento", "Carlos Demostración Rivera"],
  ["GAD", "Gerencia Administrativa", "Ana Usuario Prueba"],
  ["GFO", "Gerencia Financiera y Operaciones", "Roberto Muestra Zelaya"],
  ["GAC", "Gerencia de Afiliaciones y Cotizaciones", "Lucía Prueba Andino"],
  ["GTI", "Gerencia de Tecnología", "Óscar Ejemplo Discua"],
  ["GDO", "Gerencia de Desarrollo Organizacional", "Karla Demostración Mejía"],
  ["ASL", "Asesoría Legal", "Fernando Muestra Cruz"],
  ["THU", "Talento Humano", "Patricia Usuario Fonseca"],
  ["AUI", "Auditoría Interna", "Héctor Prueba Bonilla"],
];

export const UNIDADES: UnidadOrganizativa[] = UNIDADES_BASE.map(
  ([codigo, nombre, responsable], i) => ({
    id: `un-${String(i + 1).padStart(2, "0")}`,
    organizacionId: ORG_ID,
    codigo,
    nombre,
    responsable,
    activa: true,
  }),
);

const unidadPorCodigo = (codigo: string) => UNIDADES.find((u) => u.codigo === codigo)?.id;

// ---------------------------------------------------------------------------
// Perfiles y roles
// ---------------------------------------------------------------------------

const PERFILES_BASE: Array<[string, ClaveRol, string, string]> = [
  ["María Ejemplo López", "admin_institucional", "GBE", "Tegucigalpa"],
  ["Carlos Demostración Rivera", "admin_archivo", "GRC", "Tegucigalpa"],
  ["Ana Usuario Prueba", "control_calidad", "GAD", "Tegucigalpa"],
  ["Roberto Muestra Zelaya", "jefe_area", "GFO", "Tegucigalpa"],
  ["Lucía Prueba Andino", "indexador", "GAC", "Tegucigalpa"],
  ["Óscar Ejemplo Discua", "superadministrador", "GTI", "Tegucigalpa"],
  ["Karla Demostración Mejía", "digitalizador", "GDO", "San Pedro Sula"],
  ["Fernando Muestra Cruz", "jefe_area", "ASL", "Tegucigalpa"],
  ["Patricia Usuario Fonseca", "indexador", "THU", "Tegucigalpa"],
  ["Héctor Prueba Bonilla", "auditor", "AUI", "Tegucigalpa"],
  ["Silvia Ejemplo Discua", "digitalizador", "GAC", "Tegucigalpa"],
  ["Mario Demostración Paz", "digitalizador", "GAD", "San Pedro Sula"],
  ["Elena Muestra Cárcamo", "control_calidad", "GBE", "Tegucigalpa"],
  ["Julio Prueba Interiano", "consulta", "GFO", "La Ceiba"],
  ["Daniela Usuario Reyes", "indexador", "GBE", "Tegucigalpa"],
];

/** Normaliza a ASCII sin depender de rangos Unicode escritos en el fuente. */
function sinAcentos(texto: string): string {
  const mapa: Record<string, string> = {
    á: "a",
    é: "e",
    í: "i",
    ó: "o",
    ú: "u",
    ü: "u",
    ñ: "n",
  };
  return texto.replace(/[^a-z0-9]/g, (c) => mapa[c] ?? "");
}

function correoDe(nombre: string): string {
  const partes = nombre.toLowerCase().split(/\s+/);
  const inicial = sinAcentos(partes[0] ?? "x").slice(0, 1) || "x";
  const apellido = sinAcentos(partes[2] ?? partes[1] ?? "demo");
  return `${inicial}${apellido}@${ORGANIZACION.dominioCorreo}`;
}

export const PERFILES: Perfil[] = PERFILES_BASE.map(([nombre, , unidad, sede], i) => {
  const rng = crearGenerador(4100 + i);
  return {
    id: `perf-${String(i + 1).padStart(2, "0")}`,
    organizacionId: ORG_ID,
    nombre,
    correo: correoDe(nombre),
    identidad: `0801-19${entero(rng, 70, 95)}-${String(entero(rng, 10000, 99999))}`,
    unidadId: unidadPorCodigo(unidad),
    sede,
    estado: i === 13 ? "inactivo" : "activo",
    mfaActivo: i % 3 !== 2,
    ultimoAcceso: new Date(Date.UTC(2026, 7, 13 - (i % 9), 8 + (i % 8), 15)).toISOString(),
  };
});

export const ASIGNACIONES: AsignacionRol[] = PERFILES_BASE.map(([, rol, unidad], i) => ({
  id: `ar-${String(i + 1).padStart(2, "0")}`,
  organizacionId: ORG_ID,
  perfilId: `perf-${String(i + 1).padStart(2, "0")}`,
  rol,
  unidadId: unidadPorCodigo(unidad),
  asignadoEn: "2026-01-15T10:00:00.000Z",
}));

export const PERFIL_SESION = PERFILES[0]!;
export const ROL_SESION: ClaveRol = "admin_institucional";

// ---------------------------------------------------------------------------
// Cuadro de clasificación documental (demostrativo)
// ---------------------------------------------------------------------------

interface EsquemaSeccion {
  codigo: string;
  nombre: string;
  unidad: string;
  series: Array<{ codigo: string; nombre: string; subseries?: string[] }>;
}

const ESQUEMA: EsquemaSeccion[] = [
  {
    codigo: "AC",
    nombre: "Afiliación y Cotizaciones",
    unidad: "GAC",
    series: [
      { codigo: "AFI", nombre: "Afiliación", subseries: ["Afiliación docente", "Reingreso"] },
      { codigo: "ACT", nombre: "Actualización de datos" },
      { codigo: "BEN", nombre: "Beneficiarios" },
      { codigo: "COT", nombre: "Cotizaciones", subseries: ["Planillas", "Conciliaciones"] },
      { codigo: "APO", nombre: "Aportaciones" },
    ],
  },
  {
    codigo: "BP",
    nombre: "Beneficios y Prestaciones",
    unidad: "GBE",
    series: [
      {
        codigo: "JUB",
        nombre: "Jubilación y Pensión",
        subseries: ["Jubilación por edad", "Jubilación por años de servicio"],
      },
      { codigo: "PRE", nombre: "Prestaciones" },
      { codigo: "INV", nombre: "Invalidez" },
      { codigo: "BFC", nombre: "Beneficios" },
      { codigo: "SSO", nombre: "Servicios sociales" },
    ],
  },
  {
    codigo: "SF",
    nombre: "Servicios Financieros",
    unidad: "GFO",
    series: [
      { codigo: "PPE", nombre: "Préstamo Personal" },
      { codigo: "PHI", nombre: "Préstamo Hipotecario", subseries: ["Avalúos", "Garantías"] },
      { codigo: "MUL", nombre: "Multicrédito" },
      { codigo: "RAP", nombre: "Rapibono" },
    ],
  },
  {
    codigo: "AD",
    nombre: "Administración",
    unidad: "GAD",
    series: [
      { codigo: "COR", nombre: "Correspondencia" },
      { codigo: "COM", nombre: "Compras" },
      { codigo: "CTR", nombre: "Contrataciones" },
      { codigo: "PRV", nombre: "Proveedores" },
    ],
  },
  {
    codigo: "FI",
    nombre: "Finanzas",
    unidad: "GFO",
    series: [
      { codigo: "CON", nombre: "Contabilidad" },
      { codigo: "PPT", nombre: "Presupuesto" },
      { codigo: "TES", nombre: "Tesorería" },
      { codigo: "EFI", nombre: "Estados financieros" },
    ],
  },
  {
    codigo: "LE",
    nombre: "Legal",
    unidad: "ASL",
    series: [
      { codigo: "RES", nombre: "Resoluciones" },
      { codigo: "CNT", nombre: "Contratos" },
      { codigo: "DIC", nombre: "Dictámenes" },
      { codigo: "PRO", nombre: "Procesos" },
    ],
  },
  {
    codigo: "TH",
    nombre: "Talento Humano",
    unidad: "THU",
    series: [
      { codigo: "EXP", nombre: "Expedientes de personal" },
      { codigo: "ACP", nombre: "Acciones de personal" },
      { codigo: "PER", nombre: "Permisos" },
      { codigo: "INC", nombre: "Incapacidades" },
    ],
  },
  {
    codigo: "AU",
    nombre: "Auditoría y Control",
    unidad: "AUI",
    series: [
      { codigo: "AUD", nombre: "Auditorías" },
      { codigo: "HAL", nombre: "Hallazgos" },
      { codigo: "SEG", nombre: "Seguimiento" },
    ],
  },
];

function construirClasificacion(): NodoClasificacion[] {
  const nodos: NodoClasificacion[] = [];
  const fondoId = "cl-fondo";
  nodos.push({
    id: fondoId,
    organizacionId: ORG_ID,
    nivel: "fondo",
    codigo: "FD",
    nombre: `Fondo documental ${ORGANIZACION.siglas}`,
    descripcion: "Fondo institucional único. Agrupa la totalidad de la producción documental.",
    orden: 1,
    activo: true,
  });

  ESQUEMA.forEach((seccion, iSeccion) => {
    const seccionId = `cl-${seccion.codigo}`;
    nodos.push({
      id: seccionId,
      organizacionId: ORG_ID,
      nivel: "seccion",
      padreId: fondoId,
      codigo: seccion.codigo,
      nombre: seccion.nombre,
      descripcion: `Sección documental a cargo de ${seccion.nombre}.`,
      unidadId: unidadPorCodigo(seccion.unidad),
      orden: iSeccion + 1,
      activo: true,
    });

    seccion.series.forEach((serie, iSerie) => {
      const serieId = `cl-${seccion.codigo}-${serie.codigo}`;
      nodos.push({
        id: serieId,
        organizacionId: ORG_ID,
        nivel: "serie",
        padreId: seccionId,
        codigo: serie.codigo,
        nombre: serie.nombre,
        descripcion: `Serie documental "${serie.nombre}".`,
        unidadId: unidadPorCodigo(seccion.unidad),
        orden: iSerie + 1,
        activo: true,
      });

      (serie.subseries ?? []).forEach((subserie, iSub) => {
        nodos.push({
          id: `${serieId}-S${iSub + 1}`,
          organizacionId: ORG_ID,
          nivel: "subserie",
          padreId: serieId,
          codigo: `S${iSub + 1}`,
          nombre: subserie,
          descripcion: `Subserie de ${serie.nombre}.`,
          unidadId: unidadPorCodigo(seccion.unidad),
          orden: iSub + 1,
          activo: true,
        });
      });
    });
  });

  return nodos;
}

export const CLASIFICACION: NodoClasificacion[] = construirClasificacion();

export const SERIES = CLASIFICACION.filter((n) => n.nivel === "serie");

// ---------------------------------------------------------------------------
// Tipos documentales
// ---------------------------------------------------------------------------

const TIPOS_BASE: Array<[string, string, string, string]> = [
  ["DNI", "Documento Nacional de Identificación", "AC-AFI", "confidencial"],
  ["RTN", "Registro Tributario Nacional", "AC-AFI", "confidencial"],
  ["SOL", "Solicitud", "AC-AFI", "interno"],
  ["CON", "Constancia", "BP-PRE", "interno"],
  ["CLB", "Constancia laboral", "AC-ACT", "interno"],
  ["ANM", "Acuerdo de nombramiento", "TH-ACP", "interno"],
  ["VOU", "Voucher", "FI-TES", "interno"],
  ["CMP", "Comprobante", "FI-CON", "interno"],
  ["CER", "Certificación", "LE-RES", "interno"],
  ["RSL", "Resolución", "LE-RES", "confidencial"],
  ["CTO", "Contrato", "LE-CNT", "confidencial"],
  ["EDC", "Estado de cuenta", "FI-CON", "confidencial"],
  ["DBA", "Documento bancario", "SF-PPE", "confidencial"],
  ["FOR", "Formulario", "AD-COR", "interno"],
  ["OFI", "Oficio", "AD-COR", "interno"],
  ["MEM", "Memorándum", "AD-COR", "interno"],
  ["DIC", "Dictamen", "LE-DIC", "confidencial"],
  ["ACT", "Acta", "AU-AUD", "confidencial"],
  ["INF", "Informe", "AU-AUD", "interno"],
  ["CRR", "Correspondencia", "AD-COR", "interno"],
];

export const TIPOS_DOCUMENTALES: TipoDocumental[] = TIPOS_BASE.map(
  ([codigo, nombre, serie, clasificacion], i) => ({
    id: `td-${codigo.toLowerCase()}`,
    organizacionId: ORG_ID,
    codigo,
    nombre,
    descripcion: `Tipo documental "${nombre}".`,
    nodoClasificacionId: `cl-${serie}`,
    clasificacionPorDefecto: clasificacion as TipoDocumental["clasificacionPorDefecto"],
    activo: true,
    orden: i + 1,
  }),
);

const tipoPorCodigo = (codigo: string) => `td-${codigo.toLowerCase()}`;

// ---------------------------------------------------------------------------
// Metadatos configurables
// ---------------------------------------------------------------------------

let contadorCampo = 0;
function campo(
  parcial: Omit<DefinicionCampo, "id" | "organizacionId" | "orden" | "activo" | "opciones"> &
    Partial<Pick<DefinicionCampo, "opciones">>,
): DefinicionCampo {
  contadorCampo += 1;
  return {
    id: `mc-${String(contadorCampo).padStart(2, "0")}`,
    organizacionId: ORG_ID,
    opciones: [],
    orden: contadorCampo,
    activo: true,
    ...parcial,
  };
}

export const DEFINICIONES_CAMPO: DefinicionCampo[] = [
  // Globales — aplican a todo tipo documental.
  campo({
    clave: "folio",
    etiqueta: "Folio",
    tipo: "numero",
    requerido: false,
    buscable: true,
    visible: true,
    extraibleIA: true,
    ayuda: "Número de folio dentro del expediente físico.",
  }),
  campo({
    clave: "fecha_emision",
    etiqueta: "Fecha de emisión",
    tipo: "fecha",
    requerido: true,
    buscable: true,
    visible: true,
    extraibleIA: true,
  }),
  campo({
    clave: "unidad_emisora",
    etiqueta: "Unidad emisora",
    tipo: "unidad",
    requerido: false,
    buscable: true,
    visible: true,
    extraibleIA: false,
  }),
  campo({
    clave: "observacion_archivo",
    etiqueta: "Observación de archivo",
    tipo: "texto_largo",
    requerido: false,
    buscable: false,
    visible: true,
    extraibleIA: false,
  }),
  // DNI
  campo({
    tipoDocumentalId: tipoPorCodigo("DNI"),
    clave: "numero_identidad",
    etiqueta: "Número de identidad",
    tipo: "texto",
    requerido: true,
    buscable: true,
    visible: true,
    extraibleIA: true,
    ayuda: "Dato sensible: la extracción automática siempre requiere confirmación.",
  }),
  campo({
    tipoDocumentalId: tipoPorCodigo("DNI"),
    clave: "vigencia",
    etiqueta: "Vigencia",
    tipo: "fecha",
    requerido: false,
    buscable: true,
    visible: true,
    extraibleIA: true,
  }),
  // RTN
  campo({
    tipoDocumentalId: tipoPorCodigo("RTN"),
    clave: "numero_rtn",
    etiqueta: "Número de RTN",
    tipo: "texto",
    requerido: true,
    buscable: true,
    visible: true,
    extraibleIA: true,
  }),
  // Resolución
  campo({
    tipoDocumentalId: tipoPorCodigo("RSL"),
    clave: "numero_resolucion",
    etiqueta: "Número de resolución",
    tipo: "texto",
    requerido: true,
    buscable: true,
    visible: true,
    extraibleIA: true,
  }),
  campo({
    tipoDocumentalId: tipoPorCodigo("RSL"),
    clave: "sentido",
    etiqueta: "Sentido de la resolución",
    tipo: "seleccion",
    requerido: true,
    buscable: true,
    visible: true,
    extraibleIA: false,
    opciones: ["Favorable", "Desfavorable", "Parcial", "Archivada"],
    valorPorDefecto: "Favorable",
  }),
  // Contrato
  campo({
    tipoDocumentalId: tipoPorCodigo("CTO"),
    clave: "monto",
    etiqueta: "Monto contratado",
    tipo: "numero",
    requerido: false,
    buscable: true,
    visible: true,
    extraibleIA: true,
  }),
  campo({
    tipoDocumentalId: tipoPorCodigo("CTO"),
    clave: "vigente",
    etiqueta: "¿Vigente?",
    tipo: "booleano",
    requerido: false,
    buscable: true,
    visible: true,
    extraibleIA: false,
    valorPorDefecto: "true",
  }),
  // Acuerdo de nombramiento
  campo({
    tipoDocumentalId: tipoPorCodigo("ANM"),
    clave: "centro_trabajo",
    etiqueta: "Centro de trabajo",
    tipo: "texto",
    requerido: true,
    buscable: true,
    visible: true,
    extraibleIA: true,
  }),
  campo({
    tipoDocumentalId: tipoPorCodigo("ANM"),
    clave: "cargo",
    etiqueta: "Cargo",
    tipo: "texto",
    requerido: false,
    buscable: true,
    visible: true,
    extraibleIA: true,
  }),
  // Estado de cuenta
  campo({
    tipoDocumentalId: tipoPorCodigo("EDC"),
    clave: "periodo",
    etiqueta: "Período",
    tipo: "texto",
    requerido: false,
    buscable: true,
    visible: true,
    extraibleIA: true,
  }),
  // Dictamen
  campo({
    tipoDocumentalId: tipoPorCodigo("DIC"),
    clave: "responsable_dictamen",
    etiqueta: "Responsable del dictamen",
    tipo: "persona",
    requerido: false,
    buscable: true,
    visible: true,
    extraibleIA: false,
  }),
  campo({
    tipoDocumentalId: tipoPorCodigo("DIC"),
    clave: "expediente_relacionado",
    etiqueta: "Expediente relacionado",
    tipo: "relacion_expediente",
    requerido: false,
    buscable: false,
    visible: true,
    extraibleIA: false,
  }),
];

// ---------------------------------------------------------------------------
// Retención documental
// ---------------------------------------------------------------------------

export const REGLAS_RETENCION: ReglaRetencion[] = SERIES.map((serie, i) => {
  const permanente = ["RES", "CNT", "JUB", "AFI", "EXP"].includes(serie.codigo);
  const bloqueo = ["PRO", "AUD"].includes(serie.codigo);
  return {
    id: `rr-${String(i + 1).padStart(2, "0")}`,
    organizacionId: ORG_ID,
    nodoClasificacionId: serie.id,
    anosGestion: permanente ? 5 : 2 + (i % 3),
    anosCentral: permanente ? 20 : 5 + (i % 6),
    disposicion: permanente ? "conservacion_permanente" : i % 4 === 0 ? "seleccion" : "eliminacion",
    transferible: !permanente,
    bloqueoLegal: bloqueo,
    motivoBloqueo: bloqueo ? "Serie alcanzada por proceso administrativo en curso." : undefined,
    notas: permanente
      ? "Valor histórico y probatorio permanente. No se elimina bajo ninguna circunstancia."
      : "Transferencia al archivo central al cumplir el plazo de gestión.",
    activa: true,
  };
});

// ---------------------------------------------------------------------------
// Tipos de expediente y checklists
// ---------------------------------------------------------------------------

interface EsquemaTipoExpediente {
  codigo: string;
  nombre: string;
  unidad: string;
  serie: string;
  clasificacion: TipoExpediente["clasificacionPorDefecto"];
  flujo: string[];
  requisitos: Array<[string, RequisitoTipoExpediente["exigencia"], string?]>;
}

const ESQUEMA_TIPOS: EsquemaTipoExpediente[] = [
  {
    codigo: "EXP-AFD",
    nombre: "Afiliación docente",
    unidad: "GAC",
    serie: "cl-AC-AFI",
    clasificacion: "confidencial",
    flujo: ["Recepción", "Integración", "Revisión", "Resolución", "Archivo"],
    requisitos: [
      ["DNI", "obligatorio"],
      ["RTN", "obligatorio"],
      ["ANM", "obligatorio"],
      ["SOL", "obligatorio"],
      ["CLB", "opcional"],
      ["CON", "condicional", "Si el afiliado registra períodos previos en otra institución"],
    ],
  },
  {
    codigo: "EXP-ACT",
    nombre: "Actualización de datos",
    unidad: "GAC",
    serie: "cl-AC-ACT",
    clasificacion: "interno",
    flujo: ["Recepción", "Verificación", "Actualización", "Archivo"],
    requisitos: [
      ["SOL", "obligatorio"],
      ["DNI", "obligatorio"],
      ["CLB", "opcional"],
    ],
  },
  {
    codigo: "EXP-BEN",
    nombre: "Registro de beneficiarios",
    unidad: "GAC",
    serie: "cl-AC-BEN",
    clasificacion: "confidencial",
    flujo: ["Recepción", "Verificación", "Registro", "Archivo"],
    requisitos: [
      ["SOL", "obligatorio"],
      ["DNI", "obligatorio"],
      ["FOR", "obligatorio"],
      ["CER", "condicional", "Si existe designación por sentencia judicial"],
    ],
  },
  {
    codigo: "EXP-PPV",
    nombre: "Prestación previsional",
    unidad: "GBE",
    serie: "cl-BP-PRE",
    clasificacion: "confidencial",
    flujo: ["Recepción", "Integración", "Dictamen", "Resolución", "Notificación", "Archivo"],
    requisitos: [
      ["SOL", "obligatorio"],
      ["DNI", "obligatorio"],
      ["CLB", "obligatorio"],
      ["DIC", "obligatorio"],
      ["RSL", "obligatorio"],
    ],
  },
  {
    codigo: "EXP-JUB",
    nombre: "Jubilación y pensión",
    unidad: "GBE",
    serie: "cl-BP-JUB",
    clasificacion: "confidencial",
    flujo: ["Recepción", "Integración", "Cálculo", "Dictamen", "Resolución", "Archivo"],
    requisitos: [
      ["SOL", "obligatorio"],
      ["DNI", "obligatorio"],
      ["ANM", "obligatorio"],
      ["CLB", "obligatorio"],
      ["EDC", "obligatorio"],
      ["RSL", "obligatorio"],
      ["DIC", "condicional", "Si la solicitud es por invalidez"],
    ],
  },
  {
    codigo: "EXP-PPE",
    nombre: "Préstamo personal",
    unidad: "GFO",
    serie: "cl-SF-PPE",
    clasificacion: "confidencial",
    flujo: ["Solicitud", "Análisis", "Aprobación", "Desembolso", "Archivo"],
    requisitos: [
      ["SOL", "obligatorio"],
      ["DNI", "obligatorio"],
      ["EDC", "obligatorio"],
      ["DBA", "obligatorio"],
      ["CTO", "obligatorio"],
    ],
  },
  {
    codigo: "EXP-PHI",
    nombre: "Préstamo hipotecario",
    unidad: "GFO",
    serie: "cl-SF-PHI",
    clasificacion: "confidencial",
    flujo: ["Solicitud", "Avalúo", "Análisis", "Aprobación", "Desembolso", "Archivo"],
    requisitos: [
      ["SOL", "obligatorio"],
      ["DNI", "obligatorio"],
      ["RTN", "obligatorio"],
      ["EDC", "obligatorio"],
      ["CTO", "obligatorio"],
      ["CER", "obligatorio"],
      ["DIC", "condicional", "Si el avalúo presenta observaciones"],
    ],
  },
  {
    codigo: "EXP-MUL",
    nombre: "Multicrédito",
    unidad: "GFO",
    serie: "cl-SF-MUL",
    clasificacion: "confidencial",
    flujo: ["Solicitud", "Análisis", "Aprobación", "Archivo"],
    requisitos: [
      ["SOL", "obligatorio"],
      ["DNI", "obligatorio"],
      ["EDC", "obligatorio"],
      ["DBA", "opcional"],
    ],
  },
  {
    codigo: "EXP-RAP",
    nombre: "Rapibono",
    unidad: "GFO",
    serie: "cl-SF-RAP",
    clasificacion: "interno",
    flujo: ["Solicitud", "Validación", "Desembolso", "Archivo"],
    requisitos: [
      ["SOL", "obligatorio"],
      ["DNI", "obligatorio"],
      ["VOU", "opcional"],
    ],
  },
  {
    codigo: "EXP-ADM",
    nombre: "Administrativo",
    unidad: "GAD",
    serie: "cl-AD-COR",
    clasificacion: "interno",
    flujo: ["Apertura", "Trámite", "Cierre"],
    requisitos: [
      ["OFI", "obligatorio"],
      ["MEM", "opcional"],
      ["INF", "opcional"],
    ],
  },
  {
    codigo: "EXP-PER",
    nombre: "Personal",
    unidad: "THU",
    serie: "cl-TH-EXP",
    clasificacion: "confidencial",
    flujo: ["Apertura", "Integración", "Actualización", "Archivo"],
    requisitos: [
      ["DNI", "obligatorio"],
      ["RTN", "obligatorio"],
      ["ANM", "obligatorio"],
      ["CLB", "obligatorio"],
      ["INC", "opcional"],
    ],
  },
  {
    codigo: "EXP-LEG",
    nombre: "Legal",
    unidad: "ASL",
    serie: "cl-LE-PRO",
    clasificacion: "reservado",
    flujo: ["Apertura", "Instrucción", "Dictamen", "Resolución", "Archivo"],
    requisitos: [
      ["OFI", "obligatorio"],
      ["DIC", "obligatorio"],
      ["RSL", "obligatorio"],
      ["ACT", "opcional"],
      ["CTO", "condicional", "Si el proceso deriva de una relación contractual"],
    ],
  },
];

export const TIPOS_EXPEDIENTE: TipoExpediente[] = ESQUEMA_TIPOS.map((t) => ({
  id: `te-${t.codigo.toLowerCase()}`,
  organizacionId: ORG_ID,
  codigo: t.codigo,
  nombre: t.nombre,
  descripcion: `Tipo de expediente "${t.nombre}". Checklist y flujo editables desde Administración.`,
  unidadId: unidadPorCodigo(t.unidad),
  clasificacionPorDefecto: t.clasificacion,
  nodoClasificacionId: t.serie,
  flujo: t.flujo,
  activo: true,
}));

export const REQUISITOS: RequisitoTipoExpediente[] = ESQUEMA_TIPOS.flatMap((t) =>
  t.requisitos
    // "INC" no es tipo documental del catálogo base; se ignora si no existe.
    .filter(([cod]) => TIPOS_DOCUMENTALES.some((td) => td.codigo === cod))
    .map(([cod, exigencia, condicion], i) => ({
      id: `rq-${t.codigo.toLowerCase()}-${i + 1}`,
      organizacionId: ORG_ID,
      tipoExpedienteId: `te-${t.codigo.toLowerCase()}`,
      tipoDocumentalId: tipoPorCodigo(cod),
      exigencia,
      condicion,
      orden: i + 1,
    })),
);

// ---------------------------------------------------------------------------
// Árbol de ubicaciones físicas
// ---------------------------------------------------------------------------

interface PlantillaUbicacion {
  nivel: NivelUbicacion;
  cantidad: number;
  prefijo: string;
  nombre: (i: number) => string;
}

function construirUbicaciones(): UbicacionArchivo[] {
  const rng: Generador = crearGenerador(90210);
  const nodos: UbicacionArchivo[] = [];

  function agregar(
    nivel: NivelUbicacion,
    codigo: string,
    nombre: string,
    padre?: UbicacionArchivo,
    capacidad?: number,
  ): UbicacionArchivo {
    const codigoCompleto = padre ? `${padre.codigoCompleto}-${codigo}` : codigo;
    const nodo: UbicacionArchivo = {
      id: `ub-${codigoCompleto.toLowerCase()}`,
      organizacionId: ORG_ID,
      nivel,
      padreId: padre?.id,
      codigo,
      codigoCompleto,
      nombre,
      capacidad,
      estado: "disponible",
      creadaEn: "2026-01-20T08:00:00.000Z",
    };
    nodos.push(nodo);
    return nodo;
  }

  const sedes: Array<[string, string, PlantillaUbicacion[]]> = [
    [
      "SC",
      "Sede Central — Tegucigalpa",
      [
        {
          nivel: "pasillo",
          cantidad: 3,
          prefijo: "P",
          nombre: (i) => `Pasillo ${String(i).padStart(2, "0")}`,
        },
        {
          nivel: "estanteria",
          cantidad: 4,
          prefijo: "E",
          nombre: (i) => `Estantería ${String(i).padStart(2, "0")}`,
        },
        {
          nivel: "nivel",
          cantidad: 4,
          prefijo: "N",
          nombre: (i) => `Nivel ${String(i).padStart(2, "0")}`,
        },
      ],
    ],
    [
      "SPS",
      "Sede Regional — San Pedro Sula",
      [
        {
          nivel: "pasillo",
          cantidad: 2,
          prefijo: "P",
          nombre: (i) => `Pasillo ${String(i).padStart(2, "0")}`,
        },
        {
          nivel: "estanteria",
          cantidad: 2,
          prefijo: "E",
          nombre: (i) => `Estantería ${String(i).padStart(2, "0")}`,
        },
        {
          nivel: "nivel",
          cantidad: 3,
          prefijo: "N",
          nombre: (i) => `Nivel ${String(i).padStart(2, "0")}`,
        },
      ],
    ],
  ];

  let numeroCaja = 1;
  let numeroCarpeta = 1;

  for (const [codigoSede, nombreSede, plantillas] of sedes) {
    const sede = agregar("sede", codigoSede, nombreSede);
    const edificio = agregar("edificio", "ED1", "Edificio Administrativo", sede);
    const area = agregar("area", "AC", "Archivo Central", edificio);
    const depositos = codigoSede === "SC" ? ["DA", "DB"] : ["DA"];

    for (const codigoDeposito of depositos) {
      const deposito = agregar(
        "deposito",
        codigoDeposito,
        `Depósito ${codigoDeposito.slice(1)}`,
        area,
      );

      const [pPasillo, pEstante, pNivel] = plantillas as [
        PlantillaUbicacion,
        PlantillaUbicacion,
        PlantillaUbicacion,
      ];

      for (let p = 1; p <= pPasillo.cantidad; p += 1) {
        const pasillo = agregar(
          "pasillo",
          `${pPasillo.prefijo}${String(p).padStart(2, "0")}`,
          pPasillo.nombre(p),
          deposito,
        );

        for (let e = 1; e <= pEstante.cantidad; e += 1) {
          const estanteria = agregar(
            "estanteria",
            `${pEstante.prefijo}${String(e).padStart(2, "0")}`,
            pEstante.nombre(e),
            pasillo,
          );

          for (let n = 1; n <= pNivel.cantidad; n += 1) {
            const nivel = agregar(
              "nivel",
              `${pNivel.prefijo}${String(n).padStart(2, "0")}`,
              pNivel.nombre(n),
              estanteria,
            );

            const cajasPorNivel = entero(rng, 1, 2);
            for (let c = 0; c < cajasPorNivel; c += 1) {
              const codigoCaja = `C${String(numeroCaja).padStart(5, "0")}`;
              numeroCaja += 1;
              const caja = agregar("caja", codigoCaja, `Caja ${codigoCaja}`, nivel, 12);
              caja.estado = entero(rng, 0, 10) > 8 ? "sellada" : "parcial";

              const carpetas = entero(rng, 1, 2);
              for (let f = 0; f < carpetas; f += 1) {
                const codigoCarpeta = `F${String(numeroCarpeta).padStart(3, "0")}`;
                numeroCarpeta += 1;
                agregar("carpeta", codigoCarpeta, `Carpeta ${codigoCarpeta}`, caja, 40);
              }
            }
          }
        }
      }
    }
  }

  return nodos;
}

export const UBICACIONES: UbicacionArchivo[] = construirUbicaciones();

export const CAJAS = UBICACIONES.filter((u) => u.nivel === "caja");
export const CARPETAS = UBICACIONES.filter((u) => u.nivel === "carpeta");

// ---------------------------------------------------------------------------
// Etiquetas
// ---------------------------------------------------------------------------

const ETIQUETAS_BASE: Array<[string, string]> = [
  ["Urgente", "peligro"],
  ["Digitalización 2026", "info"],
  ["Transferencia pendiente", "advertencia"],
  ["Valor histórico", "acento"],
  ["Revisión legal", "suave"],
  ["Reposición", "neutro"],
];

export const ETIQUETAS: Etiqueta[] = ETIQUETAS_BASE.map(([nombre, color], i) => ({
  id: `tag-${i + 1}`,
  organizacionId: ORG_ID,
  nombre,
  color,
}));
