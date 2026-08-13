import { MODULOS, ROLES } from "./catalogos";

export type NivelPermiso = "total" | "edicion" | "lectura" | "ninguno";

export const ETIQUETAS_PERMISO: Record<NivelPermiso, string> = {
  total: "Total",
  edicion: "Edición",
  lectura: "Lectura",
  ninguno: "Sin acceso",
};

const MODULOS_POR_ROL: Record<string, string[]> = {
  "Jefe de Archivo": ["Archivo Físico", "Trazabilidad", "Expedientes", "Digitalización"],
  Digitalizador: ["Digitalización", "Expedientes"],
  "Analista de Calidad": ["Control de Calidad", "Expedientes", "Digitalización"],
  "Analista de Trámites": ["Trámites", "Afiliados", "Expedientes"],
  "Oficial de Ventanilla": ["Ventanilla", "Trámites", "Afiliados"],
  "Auditor Interno": ["Auditoría", "Reportes", "Trazabilidad"],
  "Director Ejecutivo": ["Reportes", "Auditoría"],
};

/** Matriz de permisos institucional por rol y módulo. */
export function permisoDe(rol: string, modulo: string): NivelPermiso {
  if (rol === "Administrador del Sistema") return "total";
  if (rol === "Consulta") return modulo === "Seguridad" ? "ninguno" : "lectura";
  if (rol === "Auditor Interno") {
    return MODULOS_POR_ROL[rol]?.includes(modulo) ? "total" : "lectura";
  }
  if (rol === "Director Ejecutivo") {
    return MODULOS_POR_ROL[rol]?.includes(modulo) ? "lectura" : "ninguno";
  }
  const propios = MODULOS_POR_ROL[rol] ?? [];
  if (propios[0] === modulo) return "total";
  if (propios.includes(modulo)) return "edicion";
  return modulo === "Seguridad" || modulo === "Administración" ? "ninguno" : "lectura";
}

export const MATRIZ_PERMISOS = ROLES.map((rol) => ({
  rol,
  permisos: MODULOS.map((modulo) => ({ modulo, nivel: permisoDe(rol, modulo) })),
}));
