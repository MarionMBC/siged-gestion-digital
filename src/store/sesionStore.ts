import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ClaveRol } from "@/nucleo/modelo";
import { PERFIL_SESION, ROL_SESION, ORG_ID } from "@/nucleo/semilla-configuracion";
import type { Contexto } from "@/nucleo/repositorio";

interface EstadoSesion {
  autenticado: boolean;
  pendienteOtp: boolean;
  perfilId: string;
  nombre: string;
  correo: string;
  rol: ClaveRol;
  unidadId?: string | undefined;
  iniciarVerificacion: (usuario: string) => void;
  confirmarAcceso: () => void;
  cerrarSesion: () => void;
  /** Cambio de rol para demostrar el efecto real de los permisos. */
  cambiarRol: (rol: ClaveRol) => void;
  suplantar: (perfil: { id: string; nombre: string; correo: string; unidadId?: string }) => void;
}

export const useSesionStore = create<EstadoSesion>()(
  persist(
    (set) => ({
      autenticado: false,
      pendienteOtp: false,
      perfilId: PERFIL_SESION.id,
      nombre: PERFIL_SESION.nombre,
      correo: PERFIL_SESION.correo,
      rol: ROL_SESION,
      unidadId: PERFIL_SESION.unidadId,
      iniciarVerificacion: () => set({ pendienteOtp: true, autenticado: false }),
      confirmarAcceso: () => set({ autenticado: true, pendienteOtp: false }),
      cerrarSesion: () => set({ autenticado: false, pendienteOtp: false }),
      cambiarRol: (rol) => set({ rol }),
      suplantar: (perfil) =>
        set({
          perfilId: perfil.id,
          nombre: perfil.nombre,
          correo: perfil.correo,
          unidadId: perfil.unidadId,
        }),
    }),
    {
      name: "siged-sesion",
      version: 3,
      // El esquema anterior guardaba usuarios del padrón viejo y el rol como
      // texto libre ("Administrador del Sistema"). Se descarta la identidad
      // completa: conservarla dejaba en la barra superior el nombre de una
      // persona que ya no existe en el sistema.
      migrate: (estado) => ({
        ...(estado as EstadoSesion),
        perfilId: PERFIL_SESION.id,
        nombre: PERFIL_SESION.nombre,
        correo: PERFIL_SESION.correo,
        rol: ROL_SESION,
        unidadId: PERFIL_SESION.unidadId,
      }),
    },
  ),
);

/** Contexto de autorización de la sesión activa. */
export function contextoActual(): Contexto {
  const s = useSesionStore.getState();
  return {
    organizacionId: ORG_ID,
    perfilId: s.perfilId,
    usuarioNombre: s.nombre,
    rol: s.rol,
    unidadId: s.unidadId,
    ip: "10.0.1.24",
    dispositivo: typeof navigator === "undefined" ? "Servidor" : navigator.userAgent.slice(0, 60),
  };
}
