import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Tema = "claro" | "oscuro";

interface EstadoTema {
  tema: Tema;
  alternarTema: () => void;
  establecerTema: (tema: Tema) => void;
}

export const useTemaStore = create<EstadoTema>()(
  persist(
    (set) => ({
      tema: "claro",
      alternarTema: () => set((s) => ({ tema: s.tema === "claro" ? "oscuro" : "claro" })),
      establecerTema: (tema) => set({ tema }),
    }),
    { name: "siged-tema" },
  ),
);

export function aplicarTemaAlDocumento(tema: Tema) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", tema === "oscuro");
}
