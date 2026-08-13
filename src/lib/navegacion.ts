import {
  Archive,
  BarChart3,
  BookMarked,
  Building2,
  ClipboardList,
  FileStack,
  FolderOpen,
  Gauge,
  Globe,
  LayoutDashboard,
  ScanLine,
  Search,
  ShieldCheck,
  Truck,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface ElementoNavegacion {
  etiqueta: string;
  ruta: string;
  icono: LucideIcon;
  descripcion: string;
  atajo?: string;
}

export interface GrupoNavegacion {
  titulo: string;
  elementos: ElementoNavegacion[];
}

export const NAVEGACION: GrupoNavegacion[] = [
  {
    titulo: "Operación",
    elementos: [
      {
        etiqueta: "Panel de control",
        ruta: "/",
        icono: LayoutDashboard,
        descripcion: "Indicadores generales de la institución",
        atajo: "G luego P",
      },
      {
        etiqueta: "Ventanilla",
        ruta: "/ventanilla",
        icono: Building2,
        descripcion: "Recepción y atención presencial",
        atajo: "G luego V",
      },
      {
        etiqueta: "Trámites",
        ruta: "/tramites",
        icono: ClipboardList,
        descripcion: "Seguimiento de solicitudes en curso",
        atajo: "G luego T",
      },
      {
        etiqueta: "Catálogo de trámites",
        ruta: "/tramites/catalogo",
        icono: ClipboardList,
        descripcion: "Servicios habilitados y plazos legales",
      },

    ],
  },
  {
    titulo: "Expedientes",
    elementos: [
      {
        etiqueta: "Afiliados",
        ruta: "/afiliados",
        icono: Users,
        descripcion: "Padrón de afiliados y beneficiarios",
        atajo: "G luego A",
      },
      {
        etiqueta: "Expedientes",
        ruta: "/expedientes",
        icono: FolderOpen,
        descripcion: "Expedientes digitales y su documentación",
        atajo: "G luego E",
      },
      {
        etiqueta: "Digitalización",
        ruta: "/digitalizacion",
        icono: ScanLine,
        descripcion: "Lotes de escaneo e indexación",
      },
      {
        etiqueta: "Control de calidad",
        ruta: "/calidad",
        icono: Gauge,
        descripcion: "Revisión de folios digitalizados",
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
        descripcion: "Cajas, estantes y ubicación física",
      },
      {
        etiqueta: "Préstamos",
        ruta: "/archivo/prestamos",
        icono: Truck,
        descripcion: "Salidas y devoluciones de expedientes",
      },
      {
        etiqueta: "Trazabilidad",
        ruta: "/trazabilidad",
        icono: FileStack,
        descripcion: "Recorrido completo de cada documento",
      },
    ],
  },
  {
    titulo: "Análisis",
    elementos: [
      {
        etiqueta: "Búsqueda avanzada",
        ruta: "/busqueda",
        icono: Search,
        descripcion: "Consulta transversal del sistema",
        atajo: "G luego B",
      },
      {
        etiqueta: "Reportes",
        ruta: "/reportes",
        icono: BarChart3,
        descripcion: "Reportes institucionales y de gestión",
      },
      {
        etiqueta: "Auditoría",
        ruta: "/auditoria",
        icono: ShieldCheck,
        descripcion: "Bitácora inalterable de eventos",
      },
    ],
  },
  {
    titulo: "Institución",
    elementos: [
      {
        etiqueta: "Usuarios y roles",
        ruta: "/admin/usuarios",
        icono: BookMarked,
        descripcion: "Administración de accesos",
      },
      {
        etiqueta: "Catálogos",
        ruta: "/admin/catalogos",
        icono: FileStack,
        descripcion: "Parámetros y catálogos maestros",
      },
      {
        etiqueta: "Portal del afiliado",
        ruta: "/portal",
        icono: Globe,
        descripcion: "Vista pública de consulta de trámites",
      },
    ],
  },
];

export const RUTAS_PLANAS: ElementoNavegacion[] = NAVEGACION.flatMap((g) => g.elementos);

export function tituloDeRuta(ruta: string): string {
  const exacta = RUTAS_PLANAS.find((e) => e.ruta === ruta);
  if (exacta) return exacta.etiqueta;
  const parcial = RUTAS_PLANAS.filter((e) => e.ruta !== "/" && ruta.startsWith(e.ruta)).sort(
    (a, b) => b.ruta.length - a.ruta.length,
  )[0];
  return parcial?.etiqueta ?? "SIGED";
}
