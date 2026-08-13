/**
 * SIGED — control de acceso basado en roles.
 *
 * La matriz de esta unidad es la fuente única de verdad de la autorización.
 * El repositorio (`src/nucleo/repositorio.ts`) la consulta ANTES de ejecutar
 * cualquier lectura o escritura, de modo que la UI nunca es la que decide: si
 * un botón se escondiera por error, la operación seguiría siendo rechazada.
 *
 * Cuando se conecte el backend, cada entrada de `MATRIZ` se traduce a una
 * política RLS sobre la tabla correspondiente; `clasificacionMaxima` se
 * traduce a un predicado adicional sobre `documents.clasificacion`.
 */

import {
  CLAVES_ROL,
  NIVEL_CLASIFICACION,
  type Clasificacion,
  type ClaveRol,
  type Rol,
} from "./modelo";

export const MODULOS = [
  "inicio",
  "digitalizacion",
  "expedientes",
  "documentos",
  "archivo",
  "catalogo",
  "busqueda",
  "calidad",
  "prestamos",
  "retencion",
  "reportes",
  "auditoria",
  "administracion",
  "configuracion",
] as const;

export type Modulo = (typeof MODULOS)[number];

export const ETIQUETA_MODULO: Record<Modulo, string> = {
  inicio: "Inicio",
  digitalizacion: "Digitalización",
  expedientes: "Expedientes",
  documentos: "Documentos",
  archivo: "Archivo físico",
  catalogo: "Catálogo documental",
  busqueda: "Búsqueda avanzada",
  calidad: "Control de calidad",
  prestamos: "Préstamos y movimientos",
  retencion: "Retención documental",
  reportes: "Reportes",
  auditoria: "Auditoría",
  administracion: "Administración",
  configuracion: "Configuración",
};

export const NIVELES = ["ninguno", "lectura", "edicion", "total"] as const;
export type NivelPermiso = (typeof NIVELES)[number];

export const ETIQUETA_NIVEL_PERMISO: Record<NivelPermiso, string> = {
  ninguno: "Sin acceso",
  lectura: "Lectura",
  edicion: "Edición",
  total: "Total",
};

export type Accion = "ver" | "crear" | "editar" | "eliminar" | "administrar";

const ORDEN_NIVEL: Record<NivelPermiso, number> = {
  ninguno: 0,
  lectura: 1,
  edicion: 2,
  total: 3,
};

/** Nivel mínimo exigido por cada acción. */
const NIVEL_REQUERIDO: Record<Accion, NivelPermiso> = {
  ver: "lectura",
  crear: "edicion",
  editar: "edicion",
  eliminar: "total",
  administrar: "total",
};

export const ROLES: Record<ClaveRol, Rol> = {
  superadministrador: {
    clave: "superadministrador",
    nombre: "Superadministrador",
    descripcion: "Acceso total al sistema y a todas las instituciones configuradas.",
    clasificacionMaxima: "reservado",
    limitadoASuUnidad: false,
  },
  admin_institucional: {
    clave: "admin_institucional",
    nombre: "Administrador institucional",
    descripcion: "Configura su institución: catálogos, tipos, metadatos, usuarios y branding.",
    clasificacionMaxima: "reservado",
    limitadoASuUnidad: false,
  },
  admin_archivo: {
    clave: "admin_archivo",
    nombre: "Administrador de archivo",
    descripcion: "Gestión archivística: ubicaciones, retención, préstamos y transferencias.",
    clasificacionMaxima: "confidencial",
    limitadoASuUnidad: false,
  },
  digitalizador: {
    clave: "digitalizador",
    nombre: "Digitalizador",
    descripcion: "Crea lotes, carga documentos y registra la ubicación del original.",
    clasificacionMaxima: "interno",
    limitadoASuUnidad: true,
  },
  indexador: {
    clave: "indexador",
    nombre: "Indexador",
    descripcion: "Completa metadatos, clasifica y asocia documentos a expedientes.",
    clasificacionMaxima: "confidencial",
    limitadoASuUnidad: true,
  },
  control_calidad: {
    clave: "control_calidad",
    nombre: "Control de calidad",
    descripcion: "Revisa, aprueba, rechaza y solicita correcciones sobre lo digitalizado.",
    clasificacionMaxima: "confidencial",
    limitadoASuUnidad: false,
  },
  jefe_area: {
    clave: "jefe_area",
    nombre: "Jefe de área",
    descripcion: "Consulta y opera sobre los expedientes y documentos de su unidad.",
    clasificacionMaxima: "confidencial",
    limitadoASuUnidad: true,
  },
  consulta: {
    clave: "consulta",
    nombre: "Consulta",
    descripcion: "Solo lectura sobre lo que su clasificación le autoriza.",
    clasificacionMaxima: "interno",
    limitadoASuUnidad: true,
  },
  auditor: {
    clave: "auditor",
    nombre: "Auditor",
    descripcion: "Lectura y auditoría completas, sin capacidad de modificación.",
    clasificacionMaxima: "reservado",
    limitadoASuUnidad: false,
  },
};

type FilaMatriz = Record<Modulo, NivelPermiso>;

function fila(base: NivelPermiso, sobre: Partial<FilaMatriz> = {}): FilaMatriz {
  const salida = Object.fromEntries(MODULOS.map((m) => [m, base])) as FilaMatriz;
  return { ...salida, ...sobre };
}

/** Matriz rol × módulo. Editable desde Administración → Roles y permisos. */
export const MATRIZ: Record<ClaveRol, FilaMatriz> = {
  superadministrador: fila("total"),
  admin_institucional: fila("total", { auditoria: "lectura" }),
  admin_archivo: fila("edicion", {
    archivo: "total",
    prestamos: "total",
    retencion: "total",
    administracion: "lectura",
    configuracion: "lectura",
    auditoria: "lectura",
  }),
  digitalizador: fila("ninguno", {
    inicio: "lectura",
    digitalizacion: "total",
    documentos: "edicion",
    expedientes: "lectura",
    archivo: "lectura",
    catalogo: "lectura",
    busqueda: "lectura",
  }),
  indexador: fila("ninguno", {
    inicio: "lectura",
    digitalizacion: "edicion",
    documentos: "total",
    expedientes: "edicion",
    catalogo: "lectura",
    archivo: "lectura",
    busqueda: "lectura",
  }),
  control_calidad: fila("ninguno", {
    inicio: "lectura",
    calidad: "total",
    documentos: "edicion",
    digitalizacion: "lectura",
    expedientes: "lectura",
    catalogo: "lectura",
    busqueda: "lectura",
    reportes: "lectura",
  }),
  jefe_area: fila("lectura", {
    calidad: "ninguno",
    administracion: "ninguno",
    configuracion: "ninguno",
    auditoria: "ninguno",
    prestamos: "edicion",
    expedientes: "edicion",
  }),
  consulta: fila("lectura", {
    calidad: "ninguno",
    administracion: "ninguno",
    configuracion: "ninguno",
    auditoria: "ninguno",
    retencion: "ninguno",
    digitalizacion: "ninguno",
    reportes: "ninguno",
  }),
  auditor: fila("lectura", {
    auditoria: "total",
    administracion: "lectura",
    configuracion: "lectura",
  }),
};

export function nivelDe(rol: ClaveRol, modulo: Modulo): NivelPermiso {
  return MATRIZ[rol][modulo];
}

/** Comprobación central de autorización. */
export function puede(rol: ClaveRol, modulo: Modulo, accion: Accion = "ver"): boolean {
  const nivel = nivelDe(rol, modulo);
  // El auditor nunca modifica, sin importar su nivel de lectura.
  if (rol === "auditor" && accion !== "ver") return modulo === "auditoria" && accion !== "eliminar";
  return ORDEN_NIVEL[nivel] >= ORDEN_NIVEL[NIVEL_REQUERIDO[accion]];
}

/** ¿El rol alcanza a ver un objeto con esta clasificación de seguridad? */
export function alcanzaClasificacion(rol: ClaveRol, clasificacion: Clasificacion): boolean {
  return NIVEL_CLASIFICACION[ROLES[rol].clasificacionMaxima] >= NIVEL_CLASIFICACION[clasificacion];
}

/** Filas para la pantalla de matriz de permisos. */
export const MATRIZ_VISIBLE = CLAVES_ROL.map((clave) => ({
  rol: ROLES[clave],
  permisos: MODULOS.map((modulo) => ({ modulo, nivel: nivelDe(clave, modulo) })),
}));
