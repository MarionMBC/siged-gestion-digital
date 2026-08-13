/** Generador pseudoaleatorio determinístico (mulberry32). */
export function crearGenerador(semilla: number) {
  let estado = semilla >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Generador = () => number;

export function entero(rng: Generador, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function decimal(rng: Generador, min: number, max: number, decimales = 2): number {
  return Number((rng() * (max - min) + min).toFixed(decimales));
}

export function elegir<T>(rng: Generador, lista: readonly T[]): T {
  const item = lista[Math.floor(rng() * lista.length)];
  return item as T;
}

export function elegirVarios<T>(rng: Generador, lista: readonly T[], cantidad: number): T[] {
  const copia = [...lista];
  const salida: T[] = [];
  for (let i = 0; i < cantidad && copia.length > 0; i += 1) {
    const indice = Math.floor(rng() * copia.length);
    salida.push(copia.splice(indice, 1)[0] as T);
  }
  return salida;
}

export function probabilidad(rng: Generador, porcentaje: number): boolean {
  return rng() * 100 < porcentaje;
}

/** Fecha de referencia del sistema para que la demo sea determinística. */
export const FECHA_REFERENCIA = new Date("2026-08-13T09:30:00");

export function restarDias(dias: number, base: Date = FECHA_REFERENCIA): string {
  const d = new Date(base);
  d.setDate(d.getDate() - dias);
  return d.toISOString();
}

export function sumarDias(dias: number, base: Date = FECHA_REFERENCIA): string {
  return restarDias(-dias, base);
}

export function restarHoras(horas: number, base: Date = FECHA_REFERENCIA): string {
  const d = new Date(base);
  d.setHours(d.getHours() - horas);
  return d.toISOString();
}

export function fechaEntre(rng: Generador, anioMin: number, anioMax: number): string {
  const anio = entero(rng, anioMin, anioMax);
  const mes = entero(rng, 0, 11);
  const dia = entero(rng, 1, 28);
  return new Date(Date.UTC(anio, mes, dia, 12, 0, 0)).toISOString();
}
