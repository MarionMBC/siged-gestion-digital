import type { Documento, EstadoExpediente, Expediente } from "@/types/dominio";
import {
  crearGenerador,
  elegir,
  entero,
  probabilidad,
  restarDias,
  type Generador,
} from "./aleatorio";
import { SEDES, TIPOS_DOCUMENTALES } from "./catalogos";
import { PARRAFOS_OCR } from "./nombres";
import { AFILIADOS, nombreCompleto } from "./afiliados";
import { NOMBRES_ANALISTAS } from "./usuarios";

const ESTADOS: EstadoExpediente[] = [
  "digitalizado",
  "digitalizado",
  "en_calidad",
  "en_calidad",
  "observado",
  "aprobado",
  "aprobado",
  "aprobado",
  "archivado",
  "prestado",
];

const FORMATOS = ["PDF", "PDF", "PDF", "TIFF", "JPG", "PNG"] as const;

function generarDocumentos(rng: Generador, expedienteId: string): Documento[] {
  const cantidad = entero(rng, 4, 22);
  let pagina = 1;
  return Array.from({ length: cantidad }, (_, i) => {
    const tipo = elegir(rng, TIPOS_DOCUMENTALES);
    const folios = entero(rng, 1, 12);
    const inicio = pagina;
    pagina += folios;
    const conOcr = probabilidad(rng, 70);
    return {
      id: `${expedienteId}-D${String(i + 1).padStart(2, "0")}`,
      nombre: `${tipo} — folio ${inicio}`,
      tipoDocumental: tipo,
      folios,
      paginaInicio: inicio,
      formato: elegir(rng, FORMATOS),
      tamanoKB: entero(rng, 120, 8400),
      fechaCarga: restarDias(entero(rng, 1, 300)),
      cargadoPor: elegir(rng, NOMBRES_ANALISTAS),
      ocr: conOcr,
      calidadDPI: elegir(rng, [200, 240, 300, 300, 400]),
      version: probabilidad(rng, 15) ? 2 : 1,
      estado: probabilidad(rng, 10) ? "observado" : probabilidad(rng, 8) ? "reemplazado" : "vigente",
      textoOCR: conOcr
        ? `${elegir(rng, PARRAFOS_OCR)}\n\n${elegir(rng, PARRAFOS_OCR)}`
        : undefined,
    } satisfies Documento;
  });
}

export function generarExpedientes(cantidad = 120): Expediente[] {
  const rng = crearGenerador(88112);

  return Array.from({ length: cantidad }, (_, i) => {
    const afiliado = AFILIADOS[i % AFILIADOS.length];
    const id = `EXP-2026-${String(4000 + i).padStart(6, "0")}`;
    const documentos = generarDocumentos(rng, id);
    const totalFolios = documentos.reduce((s, d) => s + d.folios, 0);
    const estado = elegir(rng, ESTADOS);
    const fechaDigitalizacion = restarDias(entero(rng, 2, 320));
    const revisado = estado === "aprobado" || estado === "archivado";

    return {
      id,
      afiliadoId: afiliado?.id ?? "AFI-2024-00100",
      afiliadoNombre: afiliado ? nombreCompleto(afiliado) : "Afiliado sin registro",
      estado,
      totalFolios,
      totalDocumentos: documentos.length,
      ubicacionFisica: {
        sede: elegir(rng, SEDES),
        deposito: `Depósito ${elegir(rng, ["A", "B", "C"])}`,
        estante: `E-${String(entero(rng, 1, 24)).padStart(2, "0")}`,
        caja: `CAJ-2026-${String(entero(rng, 1, 40)).padStart(4, "0")}`,
        lote: `LOT-2026-${String(entero(rng, 100, 128)).padStart(4, "0")}`,
      },
      fechaDigitalizacion,
      digitalizadoPor: elegir(rng, NOMBRES_ANALISTAS),
      fechaRevision: revisado ? restarDias(entero(rng, 1, 60)) : undefined,
      revisadoPor: revisado ? elegir(rng, NOMBRES_ANALISTAS) : undefined,
      documentos,
      completitud: entero(rng, 55, 100),
      observaciones: documentos.filter((d) => d.estado === "observado").length,
      tamanoMB: Number((documentos.reduce((s, d) => s + d.tamanoKB, 0) / 1024).toFixed(1)),
    } satisfies Expediente;
  });
}

export const EXPEDIENTES: Expediente[] = generarExpedientes();
