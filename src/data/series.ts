import { crearGenerador, entero } from "./aleatorio";
import { DEPARTAMENTOS, ESTACIONES, TIPOS_TRAMITE } from "./catalogos";
import { NOMBRES_ANALISTAS } from "./usuarios";

const MESES = [
  "Sep 25",
  "Oct 25",
  "Nov 25",
  "Dic 25",
  "Ene 26",
  "Feb 26",
  "Mar 26",
  "Abr 26",
  "May 26",
  "Jun 26",
  "Jul 26",
  "Ago 26",
];

export interface PuntoProduccion {
  mes: string;
  digitalizados: number;
  validados: number;
  archivados: number;
}

export function serieProduccion(meses = 12): PuntoProduccion[] {
  const rng = crearGenerador(1102);
  const total = Array.from({ length: 24 }, (_, i) => {
    const base = 1200 + i * 42;
    const digitalizados = base + entero(rng, -180, 260);
    const validados = Math.round(digitalizados * (0.78 + rng() * 0.14));
    const archivados = Math.round(validados * (0.72 + rng() * 0.18));
    const etiqueta = MESES[i % MESES.length] ?? `M${i}`;
    return { mes: etiqueta, digitalizados, validados, archivados };
  });
  return total.slice(24 - meses);
}

export const SERIE_KPI_EXPEDIENTES = [
  18200, 19100, 19850, 20400, 21100, 21600, 22050, 22600, 23050, 23480, 23900, 24187,
];
export const SERIE_KPI_TRAMITES = [410, 398, 386, 402, 377, 365, 371, 358, 349, 355, 361, 342];
export const SERIE_KPI_TIEMPO = [12.1, 11.6, 11.2, 10.8, 10.4, 10.1, 9.8, 9.5, 9.2, 8.9, 8.6, 8.4];
export const SERIE_KPI_SLA = [86.2, 87.1, 88.4, 88.9, 89.6, 90.4, 91.1, 91.8, 92.4, 93.1, 93.6, 94.2];

export function tramitesPorTipo() {
  const rng = crearGenerador(5566);
  return TIPOS_TRAMITE.map((tipo) => ({ tipo, cantidad: entero(rng, 18, 240) }))
    .sort((a, b) => b.cantidad - a.cantidad)
    .slice(0, 8);
}

export function productividadPorAnalista() {
  const rng = crearGenerador(7788);
  return NOMBRES_ANALISTAS.map((nombre) => ({
    analista: nombre.replace(/^\S+\s/, "").split(" ").slice(0, 2).join(" "),
    resueltos: entero(rng, 28, 96),
  }));
}

export function tiempoPorEtapa() {
  const rng = crearGenerador(9911);
  return ESTACIONES.map((estacion) => ({
    estacion,
    horas: Number((entero(rng, 3, 30) + rng()).toFixed(1)),
  }));
}

export function volumenPorDepartamento() {
  const rng = crearGenerador(4242);
  return DEPARTAMENTOS.map((departamento) => ({
    departamento,
    expedientes: entero(rng, 120, 3800),
  }));
}
