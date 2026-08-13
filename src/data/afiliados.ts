import type { Afiliado, Beneficiario, EstadoAfiliado } from "@/types/dominio";
import {
  crearGenerador,
  decimal,
  elegir,
  entero,
  fechaEntre,
  probabilidad,
  type Generador,
} from "./aleatorio";
import {
  CARGOS,
  CODIGOS_DEPARTAMENTO,
  DEPARTAMENTOS,
  INSTITUCIONES,
  MUNICIPIOS,
  PARENTESCOS,
} from "./catalogos";
import { APELLIDOS, NOMBRES_F, NOMBRES_M } from "./nombres";

const ESTADOS: EstadoAfiliado[] = [
  "activo",
  "activo",
  "activo",
  "activo",
  "jubilado",
  "jubilado",
  "pensionado",
  "suspendido",
  "retirado",
  "fallecido",
];

function generarBeneficiarios(rng: Generador, apellidos: string): Beneficiario[] {
  const cantidad = entero(rng, 1, 3);
  const porcentajes =
    cantidad === 1 ? [100] : cantidad === 2 ? [60, 40] : [50, 30, 20];
  return Array.from({ length: cantidad }, (_, i) => {
    const nombre = `${elegir(rng, probabilidad(rng, 50) ? NOMBRES_F : NOMBRES_M)} ${apellidos}`;
    return {
      id: `BEN-${entero(rng, 1000, 9999)}-${i}`,
      nombre,
      identidad: `${elegir(rng, Object.values(CODIGOS_DEPARTAMENTO))}-${entero(rng, 1960, 2010)}-${String(entero(rng, 100, 99999)).padStart(5, "0")}`,
      parentesco: elegir(rng, PARENTESCOS),
      porcentaje: porcentajes[i] ?? 0,
    } satisfies Beneficiario;
  });
}

export function generarAfiliados(cantidad = 80): Afiliado[] {
  const rng = crearGenerador(20260813);

  return Array.from({ length: cantidad }, (_, i) => {
    const sexo = probabilidad(rng, 52) ? "F" : "M";
    const nombres = elegir(rng, sexo === "F" ? NOMBRES_F : NOMBRES_M);
    const apellidos = `${elegir(rng, APELLIDOS)} ${elegir(rng, APELLIDOS)}`;
    const departamento = elegir(rng, DEPARTAMENTOS);
    const municipio = elegir(rng, MUNICIPIOS[departamento] ?? ["Cabecera"]);
    const anosServicio = entero(rng, 3, 38);
    const salarioBase = entero(rng, 12000, 78000);
    const aportacionMensual = Number((salarioBase * 0.07).toFixed(2));
    const totalAportado = Number((aportacionMensual * anosServicio * 12 * 1.04).toFixed(2));
    const anioNacimiento = 2026 - entero(rng, 30, 68);
    const codigo = CODIGOS_DEPARTAMENTO[departamento] ?? "0801";

    return {
      id: `AFI-2024-${String(100 + i).padStart(5, "0")}`,
      identidad: `${codigo}-${anioNacimiento}-${String(entero(rng, 100, 99999)).padStart(5, "0")}`,
      nombres,
      apellidos,
      fechaNacimiento: fechaEntre(rng, anioNacimiento, anioNacimiento),
      sexo,
      estado: elegir(rng, ESTADOS),
      institucion: elegir(rng, INSTITUCIONES),
      cargo: elegir(rng, CARGOS),
      fechaIngreso: fechaEntre(rng, 2026 - anosServicio, 2026 - anosServicio),
      anosServicio,
      salarioBase,
      aportacionMensual,
      totalAportado,
      departamento,
      municipio,
      direccion: `Colonia ${elegir(rng, ["Kennedy", "El Sauce", "Las Uvas", "San Miguel", "Los Pinos", "El Centro"])}, ${entero(rng, 1, 12)}ª calle, casa ${entero(rng, 100, 4500)}`,
      telefono: `9${entero(rng, 1, 9)}${String(entero(rng, 10, 99))}-${String(entero(rng, 1000, 9999))}`,
      correo: `${nombres.split(" ")[0]?.toLowerCase()}.${(apellidos.split(" ")[0] ?? "").toLowerCase()}@correo.hn`
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, ""),
      beneficiarios: generarBeneficiarios(rng, apellidos),
      expedienteId: `EXP-2026-${String(4000 + i).padStart(6, "0")}`,
      completitudExpediente: entero(rng, 42, 100),
    } satisfies Afiliado;
  });
}

export const AFILIADOS: Afiliado[] = generarAfiliados();

export function nombreCompleto(a: Afiliado): string {
  return `${a.nombres} ${a.apellidos}`;
}

/** Serie de aportaciones de 12 meses de un afiliado (determinística). */
export function aportacionesAnuales(afiliado: Afiliado) {
  const rng = crearGenerador(afiliado.id.length * 977 + afiliado.salarioBase);
  const meses = [
    "Sep",
    "Oct",
    "Nov",
    "Dic",
    "Ene",
    "Feb",
    "Mar",
    "Abr",
    "May",
    "Jun",
    "Jul",
    "Ago",
  ];
  let acumulado = 0;
  return meses.map((mes) => {
    const monto = Number(
      (afiliado.aportacionMensual * decimal(rng, 0.97, 1.06, 3)).toFixed(2),
    );
    acumulado += monto;
    return { mes, monto, acumulado: Number(acumulado.toFixed(2)) };
  });
}
