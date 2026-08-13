/**
 * Puente entre React y el repositorio.
 *
 * El store NO contiene reglas: solo mantiene la instantánea de la base y
 * reenvía cada mutación al repositorio, que es quien autoriza y audita. Por
 * eso toda acción pasa por `ejecutar()`.
 */

import { create } from "zustand";
import { toast } from "sonner";
import type { BaseSiged } from "@/nucleo/modelo";
import {
  ErrorAutorizacion,
  leerBase,
  rehidratar,
  reiniciarBase,
  type Contexto,
} from "@/nucleo/repositorio";
import { contextoActual } from "./sesionStore";

interface EstadoSiged {
  base: BaseSiged;
  hidratado: boolean;
  /** Reaplica el estado persistido. Se llama tras el montaje, no en SSR. */
  hidratar: () => void;
  reiniciar: () => void;
  /** Ejecuta una operación del repositorio y sincroniza la instantánea. */
  ejecutar: <T>(operacion: (ctx: Contexto) => T, mensajeExito?: string) => T | undefined;
  refrescar: () => void;
}

export const useSigedStore = create<EstadoSiged>()((set) => ({
  base: leerBase(),
  hidratado: false,

  hidratar: () => {
    const persistida = rehidratar();
    set({ base: persistida ?? leerBase(), hidratado: true });
  },

  reiniciar: () => {
    set({ base: reiniciarBase() });
    toast.success("Entorno demostrativo restablecido");
  },

  refrescar: () => set({ base: leerBase() }),

  ejecutar: (operacion, mensajeExito) => {
    try {
      const resultado = operacion(contextoActual());
      set({ base: leerBase() });
      if (mensajeExito) toast.success(mensajeExito);
      return resultado;
    } catch (error) {
      // El repositorio ya dejó el intento auditado; aquí solo se informa.
      set({ base: leerBase() });
      const mensaje =
        error instanceof ErrorAutorizacion
          ? error.detalle
          : error instanceof Error
            ? error.message
            : "No fue posible completar la operación.";
      toast.error(mensaje);
      return undefined;
    }
  },
}));

/** Selector con memoria estable para derivar de la base. */
export function useBase<T>(selector: (base: BaseSiged) => T): T {
  return useSigedStore((s) => selector(s.base));
}

export function useDocumento(id: string | undefined) {
  return useBase((b) => b.documentos.find((d) => d.id === id));
}

export function useExpediente(id: string | undefined) {
  return useBase((b) => b.expedientes.find((e) => e.id === id));
}

export function useLote(id: string | undefined) {
  return useBase((b) => b.lotes.find((l) => l.id === id));
}

export function useConfiguracion() {
  return useBase((b) => b.configuraciones[0]!);
}

export function useOrganizacion() {
  return useBase((b) => b.organizaciones[0]!);
}
