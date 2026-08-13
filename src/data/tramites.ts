import type {
  EstadoTramite,
  EventoTramite,
  Prioridad,
  RequisitoTramite,
  Tramite,
} from "@/types/dominio";
import {
  crearGenerador,
  elegir,
  entero,
  probabilidad,
  restarDias,
  sumarDias,
  type Generador,
} from "./aleatorio";
import { SEDES, TIPOS_TRAMITE } from "./catalogos";
import { AFILIADOS, nombreCompleto } from "./afiliados";
import { NOMBRES_ANALISTAS } from "./usuarios";
import { formatearIdentidad } from "@/lib/formato";

export const ETAPAS_TRAMITE: Record<EstadoTramite, string> = {
  recibido: "Recepción de solicitud",
  en_revision: "Revisión documental",
  subsanacion: "Subsanación por el afiliado",
  en_dictamen: "Dictamen técnico",
  aprobado: "Resolución aprobada",
  rechazado: "Resolución denegada",
  notificado: "Notificación al afiliado",
  cerrado: "Expediente cerrado",
};

const ESTADOS: EstadoTramite[] = [
  "recibido",
  "recibido",
  "en_revision",
  "en_revision",
  "en_revision",
  "subsanacion",
  "en_dictamen",
  "en_dictamen",
  "aprobado",
  "notificado",
  "rechazado",
  "cerrado",
];

const PRIORIDADES: Prioridad[] = ["baja", "normal", "normal", "normal", "alta", "urgente"];

const REQUISITOS_BASE = [
  "Tarjeta de identidad vigente",
  "Constancia de trabajo actualizada",
  "Historial salarial certificado",
  "Constancia de aportaciones",
  "Solicitud firmada",
  "Declaración jurada de beneficiarios",
  "Partida de nacimiento",
  "Dictamen médico",
  "Estado de cuenta bancario",
  "Fotografía reciente",
];

function generarRequisitos(rng: Generador): RequisitoTramite[] {
  const cantidad = entero(rng, 6, 10);
  return REQUISITOS_BASE.slice(0, cantidad).map((nombre, i) => {
    const entregado = probabilidad(rng, 78);
    return {
      nombre,
      obligatorio: i < 5,
      entregado,
      observacion: entregado ? undefined : "Pendiente de entrega en ventanilla",
    } satisfies RequisitoTramite;
  });
}

function generarHistorial(
  rng: Generador,
  estado: EstadoTramite,
  diasTranscurridos: number,
): EventoTramite[] {
  const secuencia: EstadoTramite[] = [
    "recibido",
    "en_revision",
    "subsanacion",
    "en_dictamen",
    estado,
  ];
  const unicos = Array.from(new Set(secuencia));
  const corte = unicos.indexOf(estado);
  const etapas = corte >= 0 ? unicos.slice(0, corte + 1) : unicos;

  return etapas.map((etapa, i) => {
    const esActual = i === etapas.length - 1;
    return {
      fecha: restarDias(Math.max(diasTranscurridos - i * entero(rng, 2, 6), 0)),
      etapa: ETAPAS_TRAMITE[etapa],
      accion: esActual ? "Etapa en curso" : "Etapa completada",
      usuario: elegir(rng, NOMBRES_ANALISTAS),
      rol: elegir(rng, ["Analista de Trámites", "Oficial de Ventanilla", "Jefe de Archivo"]),
      comentario: esActual
        ? "Se encuentra en análisis por la unidad responsable."
        : "Documentación verificada conforme a la normativa institucional.",
      duracionHoras: esActual ? undefined : entero(rng, 3, 72),
      resultado: esActual ? "en_curso" : "completado",
    } satisfies EventoTramite;
  });
}

export function generarTramites(cantidad = 95): Tramite[] {
  const rng = crearGenerador(451209);

  return Array.from({ length: cantidad }, (_, i) => {
    const afiliado = AFILIADOS[entero(rng, 0, AFILIADOS.length - 1)] ?? AFILIADOS[0]!;
    const estado = i < 12 ? elegir(rng, ESTADOS.slice(0, 8)) : elegir(rng, ESTADOS);
    const diasTranscurridos = entero(rng, 1, 48);
    const slaPorcentaje = i < 12 ? entero(rng, 101, 120) : i < 32 ? entero(rng, 70, 99) : entero(rng, 12, 69);
    const tipo = elegir(rng, TIPOS_TRAMITE);
    const conMonto = !tipo.startsWith("Constancia");

    return {
      id: `TRM-2026-${String(1000 + i).padStart(5, "0")}`,
      tipo,
      afiliadoId: afiliado.id,
      afiliadoNombre: nombreCompleto(afiliado),
      afiliadoIdentidad: formatearIdentidad(afiliado.identidad),
      estado,
      prioridad: i < 12 ? elegir(rng, ["alta", "urgente"] as Prioridad[]) : elegir(rng, PRIORIDADES),
      fechaRecepcion: restarDias(diasTranscurridos),
      fechaLimite: sumarDias(entero(rng, -6, 24)),
      diasTranscurridos,
      slaPorcentaje,
      etapaActual: ETAPAS_TRAMITE[estado],
      responsable: elegir(rng, NOMBRES_ANALISTAS),
      sede: elegir(rng, SEDES),
      montoEstimado: conMonto ? entero(rng, 8000, 480000) : undefined,
      requisitos: generarRequisitos(rng),
      historial: generarHistorial(rng, estado, diasTranscurridos),
    } satisfies Tramite;
  });
}

export const TRAMITES: Tramite[] = generarTramites();
