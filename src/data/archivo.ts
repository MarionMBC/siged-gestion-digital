import type { Caja, Lote, PasoRuta, Prestamo } from "@/types/dominio";
import { crearGenerador, elegir, entero, probabilidad, restarDias, type Generador } from "./aleatorio";
import { DEPARTAMENTOS, ESTACIONES, MUNICIPIOS, SEDES, TIEMPO_ESTANDAR_ESTACION } from "./catalogos";
import { NOMBRES_ANALISTAS } from "./usuarios";
import { EXPEDIENTES } from "./expedientes";

export function generarCajas(cantidad = 40): Caja[] {
  const rng = crearGenerador(31415);
  return Array.from({ length: cantidad }, (_, i) => {
    const capacidad = elegir(rng, [40, 50, 60, 80]);
    const ocupacion = entero(rng, 8, capacidad);
    const estado: Caja["estado"] =
      ocupacion >= capacidad ? "sellada" : ocupacion > capacidad * 0.85 ? "llena" : "disponible";
    const id = `CAJ-2026-${String(i + 1).padStart(4, "0")}`;
    return {
      id,
      sede: elegir(rng, SEDES),
      deposito: `Depósito ${elegir(rng, ["A", "B", "C"])}`,
      estante: `E-${String(entero(rng, 1, 24)).padStart(2, "0")}`,
      nivel: `N${entero(rng, 1, 5)}`,
      capacidad,
      ocupacion,
      estado,
      codigoQR: `INPREMA|${id}`,
    } satisfies Caja;
  });
}

export const CAJAS: Caja[] = generarCajas();

function generarPasos(rng: Generador, indiceEtapa: number): PasoRuta[] {
  return ESTACIONES.map((estacion, i) => {
    const estado: PasoRuta["estado"] =
      i < indiceEtapa ? "completado" : i === indiceEtapa ? "en_curso" : "pendiente";
    const estandar = TIEMPO_ESTANDAR_ESTACION[estacion] ?? 8;
    const duracion = Number((estandar * (0.6 + rng() * 1.1)).toFixed(1));
    const inicio = restarDias(entero(rng, 3, 40) - i);
    return {
      estacion,
      responsable: elegir(rng, NOMBRES_ANALISTAS),
      fechaInicio: inicio,
      fechaFin: estado === "completado" ? restarDias(entero(rng, 1, 30) - i) : undefined,
      duracionHoras: estado === "pendiente" ? undefined : duracion,
      estado,
      observaciones:
        estado === "completado" && probabilidad(rng, 25)
          ? "Se detectaron folios con sesgo; corregidos en la misma estación."
          : undefined,
    } satisfies PasoRuta;
  });
}

export function generarLotes(cantidad = 28): Lote[] {
  const rng = crearGenerador(2718);
  return Array.from({ length: cantidad }, (_, i) => {
    const departamento = elegir(rng, DEPARTAMENTOS);
    const requeridas = entero(rng, 30, 90);
    const indiceEtapa = entero(rng, 0, ESTACIONES.length - 1);
    const digitalizadas = Math.min(
      requeridas,
      Math.round((requeridas * (indiceEtapa + 1)) / ESTACIONES.length),
    );
    const estado: Lote["estado"] =
      indiceEtapa === 0
        ? "abierto"
        : indiceEtapa >= ESTACIONES.length - 1
          ? "cerrado"
          : indiceEtapa === 5
            ? "en_calidad"
            : "en_proceso";

    return {
      id: `LOT-2026-${String(100 + i).padStart(4, "0")}`,
      cajaId: CAJAS[i % CAJAS.length]?.id ?? "CAJ-2026-0001",
      sede: elegir(rng, SEDES),
      departamento,
      municipio: elegir(rng, MUNICIPIOS[departamento] ?? ["Cabecera"]),
      fichasRequeridas: requeridas,
      fichasDigitalizadas: digitalizadas,
      estado,
      fechaCreacion: restarDias(entero(rng, 5, 120)),
      creadoPor: elegir(rng, NOMBRES_ANALISTAS),
      observaciones:
        estado === "cerrado"
          ? "Lote conciliado y remitido a archivo final."
          : "Lote en proceso conforme a la hoja de ruta institucional.",
      pasos: generarPasos(rng, indiceEtapa),
    } satisfies Lote;
  });
}

export const LOTES: Lote[] = generarLotes();

export function generarPrestamos(cantidad = 18): Prestamo[] {
  const rng = crearGenerador(9091);
  return Array.from({ length: cantidad }, (_, i) => {
    const expediente = EXPEDIENTES[entero(rng, 0, EXPEDIENTES.length - 1)] ?? EXPEDIENTES[0]!;
    const diasSalida = entero(rng, 2, 60);
    const diasCompromiso = diasSalida - entero(rng, 5, 25);
    const devuelto = probabilidad(rng, 45);
    const estado: Prestamo["estado"] = devuelto
      ? "devuelto"
      : diasCompromiso < 0
        ? "vigente"
        : "vencido";

    return {
      id: `PRE-2026-${String(200 + i).padStart(4, "0")}`,
      expedienteId: expediente.id,
      afiliadoNombre: expediente.afiliadoNombre,
      solicitante: elegir(rng, NOMBRES_ANALISTAS),
      motivo: elegir(rng, [
        "Revisión de trámite de jubilación",
        "Auditoría interna",
        "Requerimiento judicial",
        "Actualización de beneficiarios",
        "Verificación de aportaciones",
      ]),
      fechaSalida: restarDias(diasSalida),
      fechaCompromiso: restarDias(diasCompromiso),
      fechaDevolucion: devuelto ? restarDias(entero(rng, 0, 10)) : undefined,
      estado,
    } satisfies Prestamo;
  });
}

export const PRESTAMOS: Prestamo[] = generarPrestamos();
