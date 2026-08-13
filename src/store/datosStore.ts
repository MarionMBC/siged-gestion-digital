import { create } from "zustand";
import type {
  Afiliado,
  Caja,
  EstadoExpediente,
  EstadoTramite,
  EventoAuditoria,
  Expediente,
  Lote,
  Prestamo,
  Tramite,
} from "@/types/dominio";
import { AFILIADOS } from "@/data/afiliados";
import { EXPEDIENTES } from "@/data/expedientes";
import { TRAMITES, ETAPAS_TRAMITE } from "@/data/tramites";
import { CAJAS, LOTES, PRESTAMOS } from "@/data/archivo";
import { AUDITORIA } from "@/data/auditoria";
import { USUARIOS } from "@/data/usuarios";
import type { Usuario } from "@/types/dominio";

interface EstadoDatos {
  afiliados: Afiliado[];
  expedientes: Expediente[];
  tramites: Tramite[];
  cajas: Caja[];
  lotes: Lote[];
  prestamos: Prestamo[];
  auditoria: EventoAuditoria[];
  usuarios: Usuario[];

  registrarAuditoria: (evento: Omit<EventoAuditoria, "id" | "fecha">) => void;
  moverTramite: (id: string, estado: EstadoTramite, usuario: string, comentario?: string) => void;
  actualizarRequisito: (tramiteId: string, requisito: string, entregado: boolean) => void;
  crearTramite: (tramite: Tramite) => void;
  crearAfiliado: (afiliado: Afiliado) => void;
  cambiarEstadoExpediente: (id: string, estado: EstadoExpediente, usuario: string) => void;
  agregarCaja: (caja: Caja) => void;
  devolverPrestamo: (id: string) => void;
  registrarPrestamo: (prestamo: Prestamo) => void;
  avanzarLote: (id: string) => void;
  crearUsuario: (usuario: Usuario) => void;
  cambiarEstadoUsuario: (id: string, estado: Usuario["estado"]) => void;
  cambiarRolUsuario: (id: string, rol: string) => void;
  alternarMfa: (id: string) => void;
}

export const useDatosStore = create<EstadoDatos>()((set, get) => ({
  afiliados: AFILIADOS,
  expedientes: EXPEDIENTES,
  tramites: TRAMITES,
  cajas: CAJAS,
  lotes: LOTES,
  prestamos: PRESTAMOS,
  auditoria: AUDITORIA,
  usuarios: USUARIOS,

  registrarAuditoria: (evento) =>
    set((s) => ({
      auditoria: [
        { ...evento, id: `AUD-${Date.now()}`, fecha: new Date().toISOString() },
        ...s.auditoria,
      ],
    })),

  moverTramite: (id, estado, usuario, comentario) => {
    set((s) => ({
      tramites: s.tramites.map((t) =>
        t.id !== id
          ? t
          : {
              ...t,
              estado,
              etapaActual: ETAPAS_TRAMITE[estado],
              historial: [
                ...t.historial.map((h) =>
                  h.resultado === "en_curso" ? { ...h, resultado: "completado" as const } : h,
                ),
                {
                  fecha: new Date().toISOString(),
                  etapa: ETAPAS_TRAMITE[estado],
                  accion: `Trámite movido a ${ETAPAS_TRAMITE[estado]}`,
                  usuario,
                  rol: "Analista de Trámites",
                  comentario: comentario ?? "Movimiento registrado desde la bandeja de trámites.",
                  resultado: estado === "rechazado" ? ("rechazado" as const) : ("en_curso" as const),
                },
              ],
            },
      ),
    }));
    get().registrarAuditoria({
      usuario,
      rol: "Analista de Trámites",
      accion: "modificacion",
      modulo: "Trámites",
      entidad: "Trámite",
      entidadId: id,
      ip: "10.0.1.24",
      dispositivo: "Windows 11 · Chrome 131",
      resultado: "exitoso",
      detalle: `Cambio de etapa a ${ETAPAS_TRAMITE[estado]}.`,
    });
  },

  actualizarRequisito: (tramiteId, requisito, entregado) =>
    set((s) => ({
      tramites: s.tramites.map((t) =>
        t.id !== tramiteId
          ? t
          : {
              ...t,
              requisitos: t.requisitos.map((r) =>
                r.nombre === requisito ? { ...r, entregado } : r,
              ),
            },
      ),
    })),

  crearTramite: (tramite) => set((s) => ({ tramites: [tramite, ...s.tramites] })),

  crearAfiliado: (afiliado) => set((s) => ({ afiliados: [afiliado, ...s.afiliados] })),

  cambiarEstadoExpediente: (id, estado, usuario) => {
    set((s) => ({
      expedientes: s.expedientes.map((e) =>
        e.id !== id
          ? e
          : {
              ...e,
              estado,
              fechaRevision: new Date().toISOString(),
              revisadoPor: usuario,
            },
      ),
    }));
    get().registrarAuditoria({
      usuario,
      rol: "Analista de Calidad",
      accion: "modificacion",
      modulo: "Control de Calidad",
      entidad: "Expediente",
      entidadId: id,
      ip: "10.0.1.24",
      dispositivo: "Windows 11 · Chrome 131",
      resultado: "exitoso",
      detalle: `Expediente marcado como ${estado}.`,
    });
  },

  agregarCaja: (caja) => set((s) => ({ cajas: [caja, ...s.cajas] })),

  registrarPrestamo: (prestamo) => set((s) => ({ prestamos: [prestamo, ...s.prestamos] })),

  devolverPrestamo: (id) =>
    set((s) => ({
      prestamos: s.prestamos.map((p) =>
        p.id === id
          ? { ...p, estado: "devuelto" as const, fechaDevolucion: new Date().toISOString() }
          : p,
      ),
    })),

  avanzarLote: (id) =>
    set((s) => ({
      lotes: s.lotes.map((l) => {
        if (l.id !== id) return l;
        const indice = l.pasos.findIndex((p) => p.estado === "en_curso");
        if (indice < 0) return l;
        return {
          ...l,
          pasos: l.pasos.map((p, i) =>
            i === indice
              ? { ...p, estado: "completado" as const, fechaFin: new Date().toISOString() }
              : i === indice + 1
                ? { ...p, estado: "en_curso" as const }
                : p,
          ),
        };
      }),
    })),

  crearUsuario: (usuario) => set((s) => ({ usuarios: [usuario, ...s.usuarios] })),

  cambiarEstadoUsuario: (id, estado) =>
    set((s) => ({ usuarios: s.usuarios.map((u) => (u.id === id ? { ...u, estado } : u)) })),

  cambiarRolUsuario: (id, rol) =>
    set((s) => ({ usuarios: s.usuarios.map((u) => (u.id === id ? { ...u, rol } : u)) })),

  alternarMfa: (id) =>
    set((s) => ({
      usuarios: s.usuarios.map((u) => (u.id === id ? { ...u, mfaActivo: !u.mfaActivo } : u)),
    })),
}));

export function useAfiliado(id: string | undefined) {
  return useDatosStore((s) => s.afiliados.find((a) => a.id === id));
}

export function useExpediente(id: string | undefined) {
  return useDatosStore((s) => s.expedientes.find((e) => e.id === id));
}

export function useTramite(id: string | undefined) {
  return useDatosStore((s) => s.tramites.find((t) => t.id === id));
}

export function useLote(id: string | undefined) {
  return useDatosStore((s) => s.lotes.find((l) => l.id === id));
}
