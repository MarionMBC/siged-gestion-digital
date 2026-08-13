import { create } from "zustand";
import { persist } from "zustand/middleware";

interface EstadoUi {
  sidebarColapsada: boolean;
  paletaAbierta: boolean;
  atajosAbiertos: boolean;
  alternarSidebar: () => void;
  establecerPaleta: (abierta: boolean) => void;
  establecerAtajos: (abiertos: boolean) => void;
}

/**
 * Estado puramente visual. Las notificaciones ya NO viven aquí: son datos del
 * dominio y se leen del repositorio como cualquier otra entidad.
 */
export const useUiStore = create<EstadoUi>()(
  persist(
    (set) => ({
      sidebarColapsada: false,
      paletaAbierta: false,
      atajosAbiertos: false,
      alternarSidebar: () => set((s) => ({ sidebarColapsada: !s.sidebarColapsada })),
      establecerPaleta: (paletaAbierta) => set({ paletaAbierta }),
      establecerAtajos: (atajosAbiertos) => set({ atajosAbiertos }),
    }),
    {
      name: "siged-ui",
      version: 2,
      partialize: (s) => ({ sidebarColapsada: s.sidebarColapsada }),
    },
  ),
);
