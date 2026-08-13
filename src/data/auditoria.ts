import type { AccionAuditoria, EventoAuditoria } from "@/types/dominio";
import { crearGenerador, elegir, entero, probabilidad, restarHoras } from "./aleatorio";
import { MODULOS } from "./catalogos";
import { USUARIOS } from "./usuarios";
import { AFILIADOS } from "./afiliados";
import { EXPEDIENTES } from "./expedientes";
import { TRAMITES } from "./tramites";

const ACCIONES: AccionAuditoria[] = [
  "consulta",
  "consulta",
  "consulta",
  "creacion",
  "modificacion",
  "modificacion",
  "descarga",
  "impresion",
  "acceso",
  "firma",
  "eliminacion",
];

const DETALLES: Record<AccionAuditoria, string> = {
  consulta: "Consultó el registro desde el listado del módulo.",
  creacion: "Creó un nuevo registro en el sistema.",
  modificacion: "Actualizó campos del registro y guardó los cambios.",
  eliminacion: "Solicitó la eliminación lógica del registro.",
  descarga: "Descargó el documento en formato PDF.",
  impresion: "Envió el documento a impresión desde el visor.",
  acceso: "Inició sesión en el sistema con doble factor.",
  firma: "Aplicó firma electrónica sobre la resolución.",
};

export function generarAuditoria(cantidad = 250): EventoAuditoria[] {
  const rng = crearGenerador(60413);

  return Array.from({ length: cantidad }, (_, i) => {
    const usuario = USUARIOS[entero(rng, 0, USUARIOS.length - 1)] ?? USUARIOS[0]!;
    const accion = elegir(rng, ACCIONES);
    const modulo = elegir(rng, MODULOS);
    const tipoEntidad = elegir(rng, ["Afiliado", "Expediente", "Trámite"] as const);
    const entidadId =
      tipoEntidad === "Afiliado"
        ? (AFILIADOS[entero(rng, 0, AFILIADOS.length - 1)]?.id ?? "AFI-2024-00100")
        : tipoEntidad === "Expediente"
          ? (EXPEDIENTES[entero(rng, 0, EXPEDIENTES.length - 1)]?.id ?? "EXP-2026-004000")
          : (TRAMITES[entero(rng, 0, TRAMITES.length - 1)]?.id ?? "TRM-2026-01000");
    const denegado = probabilidad(rng, 8);
    const conCambio = accion === "modificacion";

    return {
      id: `AUD-${String(100000 + i)}`,
      fecha: restarHoras(entero(rng, 0, 24 * 30)),
      usuario: usuario.nombre,
      rol: usuario.rol,
      accion,
      modulo,
      entidad: tipoEntidad,
      entidadId,
      ip: `10.${entero(rng, 0, 4)}.${entero(rng, 1, 254)}.${entero(rng, 1, 254)}`,
      dispositivo: elegir(rng, [
        "Windows 11 · Chrome 131",
        "Windows 10 · Edge 130",
        "macOS 15 · Safari 18",
        "Android 15 · Chrome móvil",
        "Ubuntu 24.04 · Firefox 133",
      ]),
      resultado: denegado ? "denegado" : "exitoso",
      detalle: denegado
        ? "Acceso denegado: el rol no cuenta con el permiso requerido."
        : DETALLES[accion],
      antes: conCambio
        ? { estado: "en_revision", responsable: "Analista de Trámites", folios: entero(rng, 10, 60) }
        : undefined,
      despues: conCambio
        ? { estado: "en_dictamen", responsable: usuario.nombre, folios: entero(rng, 10, 60) }
        : undefined,
    } satisfies EventoAuditoria;
  }).sort((a, b) => b.fecha.localeCompare(a.fecha));
}

export const AUDITORIA: EventoAuditoria[] = generarAuditoria();

/** Matriz 7x24 de actividad (día de la semana × hora). */
export function matrizActividad(): number[][] {
  const rng = crearGenerador(3344);
  return Array.from({ length: 7 }, (_, dia) =>
    Array.from({ length: 24 }, (_, hora) => {
      if (dia > 4) return entero(rng, 0, 6);
      if (hora < 6 || hora > 20) return entero(rng, 0, 4);
      return entero(rng, 12, 90);
    }),
  );
}
