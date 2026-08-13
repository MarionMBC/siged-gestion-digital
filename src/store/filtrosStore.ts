import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface FiltrosAfiliados {
  busqueda: string;
  estado: string;
  institucion: string;
  departamento: string;
  serviciosMin: number;
  vista: "tabla" | "tarjetas";
}

export interface FiltrosTramites {
  busqueda: string;
  estado: string;
  tipo: string;
  prioridad: string;
  vista: "kanban" | "tabla";
}

interface EstadoFiltros {
  afiliados: FiltrosAfiliados;
  tramites: FiltrosTramites;
  actualizarAfiliados: (parcial: Partial<FiltrosAfiliados>) => void;
  limpiarAfiliados: () => void;
  actualizarTramites: (parcial: Partial<FiltrosTramites>) => void;
  limpiarTramites: () => void;
}

const AFILIADOS_INICIAL: FiltrosAfiliados = {
  busqueda: "",
  estado: "todos",
  institucion: "todas",
  departamento: "todos",
  serviciosMin: 0,
  vista: "tabla",
};

const TRAMITES_INICIAL: FiltrosTramites = {
  busqueda: "",
  estado: "todos",
  tipo: "todos",
  prioridad: "todas",
  vista: "kanban",
};

export const useFiltrosStore = create<EstadoFiltros>()(
  persist(
    (set) => ({
      afiliados: AFILIADOS_INICIAL,
      tramites: TRAMITES_INICIAL,
      actualizarAfiliados: (parcial) =>
        set((s) => ({ afiliados: { ...s.afiliados, ...parcial } })),
      limpiarAfiliados: () => set((s) => ({ afiliados: { ...AFILIADOS_INICIAL, vista: s.afiliados.vista } })),
      actualizarTramites: (parcial) => set((s) => ({ tramites: { ...s.tramites, ...parcial } })),
      limpiarTramites: () => set((s) => ({ tramites: { ...TRAMITES_INICIAL, vista: s.tramites.vista } })),
    }),
    { name: "siged-filtros" },
  ),
);
