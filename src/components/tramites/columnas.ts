import type { EstadoTramite } from "@/types/dominio";

export interface ColumnaKanban {
  id: string;
  titulo: string;
  estadoDestino: EstadoTramite;
  estados: EstadoTramite[];
}

export const COLUMNAS_KANBAN: ColumnaKanban[] = [
  { id: "recibido", titulo: "Recibidos", estadoDestino: "recibido", estados: ["recibido"] },
  {
    id: "en_revision",
    titulo: "En revisión",
    estadoDestino: "en_revision",
    estados: ["en_revision"],
  },
  {
    id: "subsanacion",
    titulo: "Subsanación",
    estadoDestino: "subsanacion",
    estados: ["subsanacion"],
  },
  { id: "en_dictamen", titulo: "En dictamen", estadoDestino: "en_dictamen", estados: ["en_dictamen"] },
  {
    id: "resolucion",
    titulo: "Resolución",
    estadoDestino: "aprobado",
    estados: ["aprobado", "rechazado"],
  },
  {
    id: "cierre",
    titulo: "Notificación y cierre",
    estadoDestino: "notificado",
    estados: ["notificado", "cerrado"],
  },
];
