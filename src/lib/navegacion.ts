import {
  Archive,
  BarChart3,
  ClipboardCheck,
  FileStack,
  FolderOpen,
  Gauge,
  LayoutDashboard,
  Library,
  ScanLine,
  Search,
  Settings,
  ShieldCheck,
  Timer,
  Truck,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { Modulo } from "@/nucleo/permisos";

export interface ElementoNavegacion {
  etiqueta: string;
  ruta: string;
  icono: LucideIcon;
  descripcion: string;
  modulo: Modulo;
  atajo?: string;
}

export interface GrupoNavegacion {
  titulo: string;
  elementos: ElementoNavegacion[];
}

/**
 * Navegación final de SIGED. El orden es el del producto, no el histórico:
 * primero lo que se hace todos los días, después el catálogo que lo sostiene,
 * después el control, y al final la configuración.
 */
export const NAVEGACION: GrupoNavegacion[] = [
  {
    titulo: "Operación",
    elementos: [
      {
        etiqueta: "Inicio",
        ruta: "/",
        icono: LayoutDashboard,
        descripcion: "Indicadores en vivo de la gestión documental",
        modulo: "inicio",
        atajo: "G luego I",
      },
      {
        etiqueta: "Digitalización",
        ruta: "/digitalizacion",
        icono: ScanLine,
        descripcion: "Lotes, carga de archivos y avance del proceso",
        modulo: "digitalizacion",
        atajo: "G luego D",
      },
      {
        etiqueta: "Expedientes",
        ruta: "/expedientes",
        icono: FolderOpen,
        descripcion: "Expedientes electrónicos y su checklist",
        modulo: "expedientes",
        atajo: "G luego E",
      },
      {
        etiqueta: "Documentos",
        ruta: "/documentos",
        icono: FileStack,
        descripcion: "Documentos digitales, metadatos y versiones",
        modulo: "documentos",
        atajo: "G luego O",
      },
    ],
  },
  {
    titulo: "Archivo",
    elementos: [
      {
        etiqueta: "Archivo físico",
        ruta: "/archivo",
        icono: Archive,
        descripcion: "Árbol de ubicaciones, cajas y carpetas",
        modulo: "archivo",
        atajo: "G luego F",
      },
      {
        etiqueta: "Catálogo documental",
        ruta: "/catalogo",
        icono: Library,
        descripcion: "Fondo, secciones, series, subseries y tipos",
        modulo: "catalogo",
        atajo: "G luego C",
      },
      {
        etiqueta: "Búsqueda avanzada",
        ruta: "/busqueda",
        icono: Search,
        descripcion: "Consulta transversal con filtros combinables",
        modulo: "busqueda",
        atajo: "G luego B",
      },
    ],
  },
  {
    titulo: "Control",
    elementos: [
      {
        etiqueta: "Control de calidad",
        ruta: "/calidad",
        icono: Gauge,
        descripcion: "Revisión, aprobación y devolución de documentos",
        modulo: "calidad",
      },
      {
        etiqueta: "Préstamos y movimientos",
        ruta: "/prestamos",
        icono: Truck,
        descripcion: "Salidas del archivo y devoluciones",
        modulo: "prestamos",
      },
      {
        etiqueta: "Retención documental",
        ruta: "/retencion",
        icono: Timer,
        descripcion: "Plazos, transferencias y bloqueos legales",
        modulo: "retencion",
      },
    ],
  },
  {
    titulo: "Institución",
    elementos: [
      {
        etiqueta: "Reportes",
        ruta: "/reportes",
        icono: BarChart3,
        descripcion: "Reportes de gestión con exportación",
        modulo: "reportes",
        atajo: "G luego R",
      },
      {
        etiqueta: "Auditoría",
        ruta: "/auditoria",
        icono: ShieldCheck,
        descripcion: "Bitácora de todo lo ocurrido en el sistema",
        modulo: "auditoria",
      },
      {
        etiqueta: "Administración",
        ruta: "/administracion",
        icono: Users,
        descripcion: "Usuarios, roles, tipos de expediente y metadatos",
        modulo: "administracion",
      },
      {
        etiqueta: "Configuración",
        ruta: "/configuracion",
        icono: Settings,
        descripcion: "Institución, branding y parámetros del sistema",
        modulo: "configuracion",
      },
    ],
  },
];

export const RUTAS_PLANAS: ElementoNavegacion[] = NAVEGACION.flatMap((g) => g.elementos);

export const ICONO_QC = ClipboardCheck;

export function tituloDeRuta(ruta: string): string {
  const exacta = RUTAS_PLANAS.find((e) => e.ruta === ruta);
  if (exacta) return exacta.etiqueta;
  const parcial = RUTAS_PLANAS.filter((e) => e.ruta !== "/" && ruta.startsWith(e.ruta)).sort(
    (a, b) => b.ruta.length - a.ruta.length,
  )[0];
  return parcial?.etiqueta ?? "SIGED";
}

export function moduloDeRuta(ruta: string): Modulo {
  const exacta = RUTAS_PLANAS.find((e) => e.ruta === ruta);
  if (exacta) return exacta.modulo;
  const parcial = RUTAS_PLANAS.filter((e) => e.ruta !== "/" && ruta.startsWith(e.ruta)).sort(
    (a, b) => b.ruta.length - a.ruta.length,
  )[0];
  return parcial?.modulo ?? "inicio";
}
