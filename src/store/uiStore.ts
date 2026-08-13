import { create } from "zustand";
import { persist } from "zustand/middleware";
import { NOTIFICACIONES } from "@/data/notificaciones";
import type { Notificacion } from "@/types/dominio";

interface EstadoUi {
  sidebarColapsada: boolean;
  sede: string;
  paletaAbierta: boolean;
  atajosAbiertos: boolean;
  notificaciones: Notificacion[];
  alternarSidebar: () => void;
  establecerSede: (sede: string) => void;
  establecerPaleta: (abierta: boolean) => void;
  establecerAtajos: (abiertos: boolean) => void;
  marcarLeida: (id: string) => void;
  marcarTodasLeidas: () => void;
}

export const useUiStore = create<EstadoUi>()(
  persist(
    (set) => ({
      sidebarColapsada: false,
      sede: "Tegucigalpa",
      paletaAbierta: false,
      atajosAbiertos: false,
      notificaciones: NOTIFICACIONES,
      alternarSidebar: () => set((s) => ({ sidebarColapsada: !s.sidebarColapsada })),
      establecerSede: (sede) => set({ sede }),
      establecerPaleta: (paletaAbierta) => set({ paletaAbierta }),
      establecerAtajos: (atajosAbiertos) => set({ atajosAbiertos }),
      marcarLeida: (id) =>
        set((s) => ({
          notificaciones: s.notificaciones.map((n) => (n.id === id ? { ...n, leida: true } : n)),
        })),
      marcarTodasLeidas: () =>
        set((s) => ({ notificaciones: s.notificaciones.map((n) => ({ ...n, leida: true })) })),
    }),
    {
      name: "siged-ui",
      partialize: (s) => ({ sidebarColapsada: s.sidebarColapsada, sede: s.sede }),
    },
  ),
);
