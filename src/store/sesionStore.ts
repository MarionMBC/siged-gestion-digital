import { create } from "zustand";
import { persist } from "zustand/middleware";
import { USUARIO_SESION } from "@/data/usuarios";

interface EstadoSesion {
  autenticado: boolean;
  pendienteOtp: boolean;
  nombre: string;
  rol: string;
  correo: string;
  iniciarVerificacion: (usuario: string) => void;
  confirmarAcceso: () => void;
  cerrarSesion: () => void;
  cambiarRol: (rol: string) => void;
}

export const useSesionStore = create<EstadoSesion>()(
  persist(
    (set) => ({
      autenticado: false,
      pendienteOtp: false,
      nombre: USUARIO_SESION.nombre,
      rol: USUARIO_SESION.rol,
      correo: USUARIO_SESION.correo,
      iniciarVerificacion: () => set({ pendienteOtp: true, autenticado: false }),
      confirmarAcceso: () => set({ autenticado: true, pendienteOtp: false }),
      cerrarSesion: () => set({ autenticado: false, pendienteOtp: false }),
      cambiarRol: (rol) => set({ rol }),
    }),
    { name: "siged-sesion" },
  ),
);
