/**
 * Datos demostrativos de operación.
 *
 * Todo lo que se genera aquí es FICTICIO y así debe presentarse en pantalla
 * (ver `ConfiguracionOrg.entornoDemostrativo` y el aviso del layout). Los
 * nombres siguen el patrón «Nombre Marcador Apellido» — Ejemplo, Demostración,
 * Muestra, Prueba, Usuario — para que ningún dato pueda confundirse con el de
 * una persona real.
 */

import {
  crearGenerador,
  elegir,
  elegirVarios,
  entero,
  probabilidad,
  restarDias,
  restarHoras,
  sumarDias,
  type Generador,
} from "@/data/aleatorio";
import {
  type Documento,
  type EstadoDocumento,
  type EstadoExpediente,
  type EventoAuditoria,
  type Expediente,
  type ExpedienteDocumento,
  type ExtraccionOCR,
  type LoteDigitalizacion,
  type MovimientoFisico,
  type Notificacion,
  type BusquedaGuardada,
  type RevisionCalidad,
  type ValorMetadato,
  type VersionDocumento,
  type CriterioQC,
  CRITERIOS_QC,
} from "./modelo";
import {
  CAJAS,
  CARPETAS,
  CLASIFICACION,
  DEFINICIONES_CAMPO,
  ORG_ID,
  PERFILES,
  REQUISITOS,
  TIPOS_DOCUMENTALES,
  TIPOS_EXPEDIENTE,
  UNIDADES,
} from "./semilla-configuracion";

const NOMBRES = [
  "María",
  "Carlos",
  "Ana",
  "Roberto",
  "Lucía",
  "Óscar",
  "Karla",
  "Fernando",
  "Patricia",
  "Héctor",
  "Silvia",
  "Mario",
  "Elena",
  "Julio",
  "Daniela",
  "Alejandro",
  "Gabriela",
  "Ramón",
  "Sofía",
  "Emilio",
];

const MARCADORES = ["Ejemplo", "Demostración", "Muestra", "Prueba", "Usuario"];

const APELLIDOS = [
  "López",
  "Rivera",
  "Zelaya",
  "Andino",
  "Discua",
  "Mejía",
  "Cruz",
  "Fonseca",
  "Bonilla",
  "Cárcamo",
  "Interiano",
  "Reyes",
  "Paz",
  "Núñez",
  "Sabillón",
];

function personaFicticia(rng: Generador): string {
  return `${elegir(rng, NOMBRES)} ${elegir(rng, MARCADORES)} ${elegir(rng, APELLIDOS)}`;
}

function identidadFicticia(rng: Generador): string {
  return `0801-${entero(rng, 1960, 2001)}-${String(entero(rng, 10000, 99999))}`;
}

const perfilesActivos = PERFILES.filter((p) => p.estado === "activo");
const tipoPorId = new Map(TIPOS_DOCUMENTALES.map((t) => [t.id, t]));
const seriePorId = new Map(CLASIFICACION.map((c) => [c.id, c]));

const CENTROS = [
  "Instituto Central Vicente Cáceres",
  "Escuela Normal Mixta Pedro Nufio",
  "Centro de Educación Básica Ramón Rosa",
  "Instituto Técnico Luis Bográn",
  "Jardín de Niños Froebel",
  "Universidad Pedagógica Nacional Francisco Morazán",
];

const ESTADOS_DOC: EstadoDocumento[] = [
  "cargado",
  "pendiente_indexacion",
  "indexado",
  "pendiente_qc",
  "rechazado",
  "corregido",
  "validado",
  "archivado",
];

interface Operacion {
  expedientes: Expediente[];
  documentos: Documento[];
  versiones: VersionDocumento[];
  expedienteDocumentos: ExpedienteDocumento[];
  valoresMetadato: ValorMetadato[];
  lotes: LoteDigitalizacion[];
  extracciones: ExtraccionOCR[];
  revisiones: RevisionCalidad[];
  movimientos: MovimientoFisico[];
  notificaciones: Notificacion[];
  busquedasGuardadas: BusquedaGuardada[];
  auditoria: EventoAuditoria[];
}

function valorDemostrativo(
  rng: Generador,
  clave: string,
  tipo: string,
  opciones: string[],
  contexto: { persona: string; identidad: string; fecha: string },
): string {
  switch (clave) {
    case "numero_identidad":
      return contexto.identidad;
    case "numero_rtn":
      return `${contexto.identidad.replace(/-/g, "")}${entero(rng, 100, 999)}`;
    case "numero_resolucion":
      return `RES-${entero(rng, 100, 999)}-2026`;
    case "centro_trabajo":
      return elegir(rng, CENTROS);
    case "cargo":
      return elegir(rng, [
        "Docente de Educación Básica III Ciclo",
        "Docente de Educación Media",
        "Director(a) de Centro Educativo",
        "Orientador(a) Educativo",
      ]);
    case "periodo":
      return `${elegir(rng, ["Ene", "Feb", "Mar", "Abr", "May", "Jun"])} 2026`;
    case "folio":
      return String(entero(rng, 1, 240));
    case "monto":
      return String(entero(rng, 25000, 850000));
    default:
      break;
  }
  switch (tipo) {
    case "numero":
      return String(entero(rng, 1, 500));
    case "fecha":
    case "fecha_hora":
      return contexto.fecha;
    case "booleano":
      return probabilidad(rng, 70) ? "true" : "false";
    case "seleccion":
    case "seleccion_multiple":
      return opciones.length ? elegir(rng, opciones) : "";
    case "persona":
      return contexto.persona;
    case "unidad":
      return elegir(rng, UNIDADES).nombre;
    case "texto_largo":
      return "Registro demostrativo generado para completar la vista. Sin valor probatorio.";
    default:
      return `Dato demostrativo ${entero(rng, 100, 999)}`;
  }
}

function textoOCR(persona: string, tipo: string, codigo: string): string {
  return [
    `${tipo.toUpperCase()} — DOCUMENTO DEMOSTRATIVO`,
    `Código interno: ${codigo}`,
    `Titular: ${persona}`,
    "Este texto es una reconstrucción demostrativa del contenido reconocido.",
    "No corresponde a un documento real y no tiene valor legal ni probatorio.",
    "Institución: Instituto Nacional de Previsión del Magisterio (entorno de demostración).",
  ].join("\n");
}

export function generarOperacion(): Operacion {
  const rng = crearGenerador(20260813);

  const expedientes: Expediente[] = [];
  const documentos: Documento[] = [];
  const versiones: VersionDocumento[] = [];
  const expedienteDocumentos: ExpedienteDocumento[] = [];
  const valoresMetadato: ValorMetadato[] = [];
  const lotes: LoteDigitalizacion[] = [];
  const extracciones: ExtraccionOCR[] = [];
  const revisiones: RevisionCalidad[] = [];
  const movimientos: MovimientoFisico[] = [];
  const notificaciones: Notificacion[] = [];
  const auditoria: EventoAuditoria[] = [];

  // -------------------------------------------------------------------------
  // Lotes de digitalización
  // -------------------------------------------------------------------------
  const estadosLote = [
    "archivado",
    "validado",
    "pendiente_qc",
    "indexado",
    "pendiente_indexacion",
    "digitalizado",
    "preparacion",
    "recibido",
  ] as const;

  estadosLote.forEach((estado, i) => {
    const responsable = elegir(rng, perfilesActivos);
    const dias = 90 - i * 10;
    lotes.push({
      id: `lot-${String(i + 1).padStart(3, "0")}`,
      organizacionId: ORG_ID,
      codigo: `LOT-2026-${String(i + 1).padStart(3, "0")}`,
      fecha: restarDias(dias),
      unidadOrigenId: elegir(rng, UNIDADES).id,
      responsableId: responsable.id,
      nodoClasificacionId: elegir(
        rng,
        CLASIFICACION.filter((c) => c.nivel === "serie"),
      ).id,
      ubicacionId: elegir(rng, CAJAS).id,
      prioridad: elegir(rng, ["baja", "normal", "normal", "alta", "urgente"] as const),
      estado,
      documentosEsperados: entero(rng, 8, 40),
      observaciones: "Lote demostrativo generado para el entorno de pruebas.",
      actualizadoEn: restarDias(Math.max(1, dias - 5)),
    });
  });

  // -------------------------------------------------------------------------
  // Expedientes
  // -------------------------------------------------------------------------
  const estadosExp: EstadoExpediente[] = [
    "abierto",
    "en_integracion",
    "en_integracion",
    "en_revision",
    "completo",
    "completo",
    "observado",
    "cerrado",
  ];

  let numeroDoc = 1;

  for (let i = 0; i < 25; i += 1) {
    const tipo = TIPOS_EXPEDIENTE[i % TIPOS_EXPEDIENTE.length]!;
    const persona = personaFicticia(rng);
    const identidad = identidadFicticia(rng);
    const estado = elegir(rng, estadosExp);
    const apertura = restarDias(entero(rng, 20, 420));
    const carpeta = elegir(rng, CARPETAS);
    const unidadId = tipo.unidadId;
    const responsable = elegir(rng, perfilesActivos);

    const expediente: Expediente = {
      id: `exp-${String(i + 1).padStart(3, "0")}`,
      organizacionId: ORG_ID,
      codigo: `EXP-2026-${String(i + 1).padStart(4, "0")}`,
      tipoExpedienteId: tipo.id,
      titulo: `${tipo.nombre} — ${persona}`,
      asunto: tipo.nombre,
      personaNombre: persona,
      personaIdentidad: identidad,
      personaRtn: probabilidad(rng, 60) ? `${identidad.replace(/-/g, "")}01` : undefined,
      numeroAfiliado: `AF-${entero(rng, 10000, 99999)}`,
      centroTrabajo: elegir(rng, CENTROS),
      unidadId,
      responsableId: responsable.id,
      estado,
      clasificacion: tipo.clasificacionPorDefecto,
      ubicacionId: carpeta.id,
      descripcion: `Expediente demostrativo del tipo "${tipo.nombre}". Los datos del titular son ficticios.`,
      etiquetas: probabilidad(rng, 35) ? ["Digitalización 2026"] : [],
      fechaApertura: apertura,
      fechaCierre: estado === "cerrado" ? restarDias(entero(rng, 1, 18)) : undefined,
      completitud: 0,
      creadoPor: responsable.id,
      actualizadoEn: restarDias(entero(rng, 1, 30)),
    };

    // Documentos que satisfacen (parte de) el checklist del tipo.
    const requisitos = REQUISITOS.filter((r) => r.tipoExpedienteId === tipo.id);
    const obligatorios = requisitos.filter((r) => r.exigencia === "obligatorio");
    const opcionales = requisitos.filter((r) => r.exigencia !== "obligatorio");

    // Un expediente cerrado o completo trae todos sus obligatorios; el resto, una parte.
    const cubiertos =
      estado === "completo" || estado === "cerrado"
        ? obligatorios
        : elegirVarios(rng, obligatorios, Math.max(1, obligatorios.length - entero(rng, 1, 2)));

    const extras = probabilidad(rng, 45) ? elegirVarios(rng, opcionales, 1) : [];

    for (const requisito of [...cubiertos, ...extras]) {
      const tipoDoc = tipoPorId.get(requisito.tipoDocumentalId);
      if (!tipoDoc) continue;

      const estadoDoc: EstadoDocumento =
        estado === "cerrado"
          ? "archivado"
          : estado === "completo"
            ? elegir(rng, ["validado", "archivado"] as const)
            : elegir(rng, ESTADOS_DOC);

      const lote = elegir(rng, lotes);
      const digitalizador = elegir(rng, perfilesActivos);
      const fechaDoc = restarDias(entero(rng, 30, 900));
      const fechaDig = restarDias(entero(rng, 1, 120));
      const codigo = `DOC-2026-${String(numeroDoc).padStart(5, "0")}`;
      const documentoId = `doc-${String(numeroDoc).padStart(4, "0")}`;
      numeroDoc += 1;

      const paginas = entero(rng, 1, 26);
      const documento: Documento = {
        id: documentoId,
        organizacionId: ORG_ID,
        codigo,
        titulo: `${tipoDoc.nombre} — ${persona}`,
        descripcion: `${tipoDoc.nombre} incorporado al expediente ${expediente.codigo}.`,
        tipoDocumentalId: tipoDoc.id,
        nodoClasificacionId: tipoDoc.nodoClasificacionId,
        unidadId,
        expedienteId: expediente.id,
        // Una fracción deliberada queda sin ubicación física, para que el KPI
        // "documentos sin ubicación" no sea siempre cero.
        ubicacionId: probabilidad(rng, 82) ? carpeta.id : undefined,
        loteId: lote.id,
        estado: estadoDoc,
        clasificacion: tipoDoc.clasificacionPorDefecto,
        fechaDocumento: fechaDoc,
        fechaDigitalizacion: fechaDig,
        digitalizadorId: digitalizador.id,
        paginas,
        formato: elegir(rng, ["PDF", "PDF", "PDF", "JPG", "PNG"] as const),
        tamanoKB: paginas * entero(rng, 90, 420),
        rutaArchivo: `${ORG_ID}/${expediente.id}/${documentoId}/v1.pdf`,
        checksum: `sha256:${Array.from({ length: 8 }, () => entero(rng, 16, 255).toString(16)).join("")}`,
        versionActual: 1,
        textoOCR: probabilidad(rng, 70) ? textoOCR(persona, tipoDoc.nombre, codigo) : undefined,
        observaciones:
          estadoDoc === "rechazado" ? "Devuelto por control de calidad: revisar orientación." : "",
        etiquetas: probabilidad(rng, 20) ? ["Urgente"] : [],
        actualizadoEn: fechaDig,
      };

      documentos.push(documento);

      versiones.push({
        id: `ver-${documentoId}-1`,
        organizacionId: ORG_ID,
        documentoId,
        version: 1,
        rutaArchivo: documento.rutaArchivo,
        checksum: documento.checksum,
        tamanoKB: documento.tamanoKB,
        paginas: documento.paginas,
        motivo: "Carga inicial desde lote de digitalización.",
        observaciones: "",
        creadaPor: digitalizador.id,
        creadaEn: fechaDig,
      });

      if (probabilidad(rng, 22)) {
        const revisor = elegir(rng, perfilesActivos);
        const fechaV2 = restarDias(entero(rng, 1, 20));
        documento.versionActual = 2;
        documento.rutaArchivo = `${ORG_ID}/${expediente.id}/${documentoId}/v2.pdf`;
        versiones.push({
          id: `ver-${documentoId}-2`,
          organizacionId: ORG_ID,
          documentoId,
          version: 2,
          rutaArchivo: documento.rutaArchivo,
          checksum: `sha256:${Array.from({ length: 8 }, () => entero(rng, 16, 255).toString(16)).join("")}`,
          tamanoKB: documento.tamanoKB + entero(rng, 40, 300),
          paginas: documento.paginas,
          motivo: "Redigitalización por observación de control de calidad.",
          observaciones: "Se corrigió la orientación de los folios 3 a 7.",
          creadaPor: revisor.id,
          creadaEn: fechaV2,
        });
      }

      expedienteDocumentos.push({
        id: `ed-${documentoId}`,
        organizacionId: ORG_ID,
        expedienteId: expediente.id,
        documentoId,
        requisitoId: requisito.id,
        agregadoPor: digitalizador.id,
        agregadoEn: fechaDig,
      });

      // Metadatos: globales + los del tipo documental.
      const definiciones = DEFINICIONES_CAMPO.filter(
        (d) => !d.tipoDocumentalId || d.tipoDocumentalId === tipoDoc.id,
      );
      const indexado =
        documento.estado !== "cargado" && documento.estado !== "pendiente_indexacion";
      for (const definicion of definiciones) {
        // Sin indexar => solo se rellenan los no requeridos, para que el KPI
        // "pendientes de indexación" tenga sentido.
        if (!indexado && definicion.requerido) continue;
        if (!definicion.requerido && !probabilidad(rng, 65)) continue;
        valoresMetadato.push({
          id: `vm-${documentoId}-${definicion.id}`,
          organizacionId: ORG_ID,
          documentoId,
          definicionId: definicion.id,
          valor: valorDemostrativo(rng, definicion.clave, definicion.tipo, definicion.opciones, {
            persona,
            identidad,
            fecha: fechaDoc,
          }),
        });
      }

      // Revisión de calidad para lo que pasó por QC.
      if (["validado", "archivado", "rechazado", "corregido"].includes(documento.estado)) {
        const revisor = elegir(rng, perfilesActivos);
        const aprobado = documento.estado === "validado" || documento.estado === "archivado";
        const criterios = Object.fromEntries(
          CRITERIOS_QC.map((c) => [c, aprobado ? true : probabilidad(rng, 65)]),
        ) as Record<CriterioQC, boolean>;
        revisiones.push({
          id: `qc-${documentoId}`,
          organizacionId: ORG_ID,
          documentoId,
          revisorId: revisor.id,
          resultado: aprobado
            ? "aprobado"
            : documento.estado === "rechazado"
              ? "rechazado"
              : "correccion_solicitada",
          criterios,
          motivo: aprobado
            ? ""
            : "Folios con orientación incorrecta y metadatos incompletos en la primera revisión.",
          revisadaEn: restarDias(entero(rng, 1, 60)),
        });
      }

      // Extracción OCR sugerida (sin aplicar) para una parte de los documentos.
      if (documento.textoOCR && probabilidad(rng, 35)) {
        extracciones.push({
          id: `ocr-${documentoId}`,
          organizacionId: ORG_ID,
          documentoId,
          motor: "Extracción demostrativa",
          texto: documento.textoOCR,
          sugerencias: [
            {
              clave: "numero_identidad",
              etiqueta: "Número de identidad",
              valor: identidad,
              confianza: 0.72 + rng() * 0.25,
              sensible: true,
            },
            {
              clave: "fecha_emision",
              etiqueta: "Fecha de emisión",
              valor: fechaDoc.slice(0, 10),
              confianza: 0.6 + rng() * 0.35,
              sensible: false,
            },
            {
              clave: "tipo_documental",
              etiqueta: "Tipo documental",
              valor: tipoDoc.nombre,
              confianza: 0.55 + rng() * 0.4,
              sensible: false,
            },
          ],
          ejecutadaEn: restarDias(entero(rng, 1, 40)),
          estado: "sugerido",
        });
      }
    }

    expedientes.push(expediente);
  }

  // Documentos sueltos, todavía sin expediente: alimentan la bandeja de indexación.
  for (let i = 0; i < 10; i += 1) {
    const tipoDoc = elegir(rng, TIPOS_DOCUMENTALES);
    const persona = personaFicticia(rng);
    const codigo = `DOC-2026-${String(numeroDoc).padStart(5, "0")}`;
    const documentoId = `doc-${String(numeroDoc).padStart(4, "0")}`;
    numeroDoc += 1;
    const digitalizador = elegir(rng, perfilesActivos);
    const fechaDig = restarDias(entero(rng, 1, 25));
    const paginas = entero(rng, 1, 14);

    documentos.push({
      id: documentoId,
      organizacionId: ORG_ID,
      codigo,
      titulo: `${tipoDoc.nombre} sin asociar — ${persona}`,
      descripcion: "Documento digitalizado pendiente de asociación a expediente.",
      tipoDocumentalId: tipoDoc.id,
      nodoClasificacionId: tipoDoc.nodoClasificacionId,
      unidadId: elegir(rng, UNIDADES).id,
      ubicacionId: probabilidad(rng, 50) ? elegir(rng, CARPETAS).id : undefined,
      loteId: elegir(rng, lotes).id,
      estado: elegir(rng, ["cargado", "pendiente_indexacion", "pendiente_qc"] as const),
      clasificacion: tipoDoc.clasificacionPorDefecto,
      fechaDocumento: restarDias(entero(rng, 30, 500)),
      fechaDigitalizacion: fechaDig,
      digitalizadorId: digitalizador.id,
      paginas,
      formato: elegir(rng, ["PDF", "JPG"] as const),
      tamanoKB: paginas * entero(rng, 90, 380),
      rutaArchivo: `${ORG_ID}/sin-expediente/${documentoId}/v1.pdf`,
      checksum: `sha256:${Array.from({ length: 8 }, () => entero(rng, 16, 255).toString(16)).join("")}`,
      versionActual: 1,
      textoOCR: textoOCR(persona, tipoDoc.nombre, codigo),
      observaciones: "",
      etiquetas: [],
      actualizadoEn: fechaDig,
    });

    versiones.push({
      id: `ver-${documentoId}-1`,
      organizacionId: ORG_ID,
      documentoId,
      version: 1,
      rutaArchivo: `${ORG_ID}/sin-expediente/${documentoId}/v1.pdf`,
      checksum: `sha256:${Array.from({ length: 8 }, () => entero(rng, 16, 255).toString(16)).join("")}`,
      tamanoKB: paginas * 200,
      paginas,
      motivo: "Carga inicial desde lote de digitalización.",
      observaciones: "",
      creadaPor: digitalizador.id,
      creadaEn: fechaDig,
    });
  }

  // -------------------------------------------------------------------------
  // Préstamos y movimientos físicos
  // -------------------------------------------------------------------------
  const estadosMov = [
    "solicitado",
    "autorizado",
    "entregado",
    "entregado",
    "entregado",
    "devuelto",
    "devuelto",
    "vencido",
    "vencido",
    "cancelado",
    "entregado",
    "devuelto",
  ] as const;

  estadosMov.forEach((estado, i) => {
    const expediente = elegir(rng, expedientes);
    const solicitante = elegir(rng, perfilesActivos);
    const entrega = elegir(rng, perfilesActivos);
    const diasSalida = entero(rng, 2, 90);
    const esVencido = estado === "vencido";
    const compromiso = esVencido
      ? restarDias(entero(rng, 2, 20))
      : sumarDias(entero(rng, 3, 25), new Date(restarDias(diasSalida)));

    movimientos.push({
      id: `mov-${String(i + 1).padStart(3, "0")}`,
      organizacionId: ORG_ID,
      tipoObjeto: elegir(rng, ["expediente", "expediente", "caja", "documento"] as const),
      objetoId: expediente.id,
      objetoDescripcion: `${expediente.codigo} — ${expediente.titulo}`,
      ubicacionOrigenId: expediente.ubicacionId,
      solicitanteId: solicitante.id,
      entregadoPorId: estado === "solicitado" ? undefined : entrega.id,
      unidadId: expediente.unidadId,
      motivo: elegir(rng, [
        "Consulta para dictamen legal.",
        "Verificación de requisitos por la unidad de beneficios.",
        "Auditoría interna programada.",
        "Atención de requerimiento del titular.",
      ]),
      fechaSolicitud: restarDias(diasSalida + 1),
      fechaSalida: ["solicitado", "autorizado", "cancelado"].includes(estado)
        ? undefined
        : restarDias(diasSalida),
      fechaCompromiso: compromiso,
      fechaDevolucion: estado === "devuelto" ? restarDias(entero(rng, 1, diasSalida)) : undefined,
      estado,
      observaciones: esVencido ? "Préstamo vencido: requiere gestión de recuperación." : "",
    });
  });

  // -------------------------------------------------------------------------
  // Notificaciones derivadas del estado real de los datos
  // -------------------------------------------------------------------------
  let numeroNotificacion = 1;
  function notificar(
    tipo: Notificacion["tipo"],
    titulo: string,
    descripcion: string,
    ruta: string,
    dias: number,
  ) {
    notificaciones.push({
      id: `not-${String(numeroNotificacion).padStart(3, "0")}`,
      organizacionId: ORG_ID,
      tipo,
      titulo,
      descripcion,
      ruta,
      leida: numeroNotificacion > 6,
      creadaEn: restarHoras(dias * 24),
    });
    numeroNotificacion += 1;
  }

  documentos
    .filter((d) => d.estado === "rechazado")
    .slice(0, 3)
    .forEach((d, i) =>
      notificar(
        "documento_rechazado",
        `Documento rechazado: ${d.codigo}`,
        "Control de calidad devolvió el documento con observaciones.",
        `/documentos/${d.id}`,
        i + 1,
      ),
    );

  movimientos
    .filter((m) => m.estado === "vencido")
    .forEach((m, i) =>
      notificar(
        "prestamo_vencido",
        `Préstamo vencido: ${m.objetoDescripcion.split(" — ")[0]}`,
        `Sin devolución registrada. Solicitante: ${
          PERFILES.find((p) => p.id === m.solicitanteId)?.nombre ?? "—"
        }.`,
        "/prestamos",
        i + 2,
      ),
    );

  expedientes
    .filter((e) => e.estado === "observado")
    .slice(0, 2)
    .forEach((e, i) =>
      notificar(
        "expediente_incompleto",
        `Expediente incompleto: ${e.codigo}`,
        "Faltan documentos obligatorios del checklist.",
        `/expedientes/${e.id}`,
        i + 3,
      ),
    );

  lotes
    .filter((l) => l.estado === "validado" || l.estado === "archivado")
    .slice(0, 2)
    .forEach((l, i) =>
      notificar(
        "lote_terminado",
        `Lote terminado: ${l.codigo}`,
        "El lote completó su recorrido y quedó disponible para archivo.",
        `/digitalizacion/${l.id}`,
        i + 4,
      ),
    );

  notificar(
    "retencion_proxima",
    "Series próximas a transferencia",
    "Hay series documentales que cumplen su plazo de archivo de gestión este trimestre.",
    "/retencion",
    5,
  );

  // -------------------------------------------------------------------------
  // Búsquedas guardadas
  // -------------------------------------------------------------------------
  const criteriosVacios = {
    texto: "",
    tipoDocumentalId: "",
    nodoClasificacionId: "",
    unidadId: "",
    clasificacion: "",
    estado: "",
    ubicacionId: "",
    etiqueta: "",
    desde: "",
    hasta: "",
    incluirOCR: true,
  };

  const busquedasGuardadas: BusquedaGuardada[] = [
    {
      id: "bg-1",
      organizacionId: ORG_ID,
      perfilId: PERFILES[0]!.id,
      nombre: "Rechazados pendientes de corrección",
      criterios: { ...criteriosVacios, estado: "rechazado" },
      creadaEn: restarDias(12),
    },
    {
      id: "bg-2",
      organizacionId: ORG_ID,
      perfilId: PERFILES[0]!.id,
      nombre: "Resoluciones confidenciales 2026",
      criterios: {
        ...criteriosVacios,
        tipoDocumentalId: "td-rsl",
        clasificacion: "confidencial",
      },
      creadaEn: restarDias(30),
    },
    {
      id: "bg-3",
      organizacionId: ORG_ID,
      perfilId: PERFILES[0]!.id,
      nombre: "Sin ubicación física registrada",
      criterios: { ...criteriosVacios, ubicacionId: "sin-ubicacion" },
      creadaEn: restarDias(5),
    },
  ];

  // -------------------------------------------------------------------------
  // Auditoría — derivada de los hechos anteriores
  // -------------------------------------------------------------------------
  let numeroEvento = 1;
  function auditar(
    perfilId: string,
    accion: EventoAuditoria["accion"],
    entidad: string,
    entidadId: string,
    modulo: string,
    contexto: string,
    fecha: string,
    resultado: EventoAuditoria["resultado"] = "exitoso",
  ) {
    const perfil = PERFILES.find((p) => p.id === perfilId) ?? PERFILES[0]!;
    auditoria.push({
      id: `aud-${String(numeroEvento).padStart(4, "0")}`,
      organizacionId: ORG_ID,
      fecha,
      perfilId: perfil.id,
      usuarioNombre: perfil.nombre,
      rol: "indexador",
      accion,
      entidad,
      entidadId,
      modulo,
      contexto,
      resultado,
      ip: `10.0.${entero(rng, 1, 4)}.${entero(rng, 10, 240)}`,
      dispositivo: elegir(rng, [
        "Windows 11 · Chrome 131",
        "Windows 10 · Edge 130",
        "macOS 15 · Safari 18",
      ]),
    });
    numeroEvento += 1;
  }

  documentos.forEach((d) => {
    auditar(
      d.digitalizadorId,
      "crear",
      "Documento",
      d.id,
      "Digitalización",
      `Carga de ${d.codigo} desde lote.`,
      d.fechaDigitalizacion,
    );
    if (d.versionActual > 1) {
      auditar(
        d.digitalizadorId,
        "nueva_version",
        "Documento",
        d.id,
        "Documentos",
        `Nueva versión v${d.versionActual} de ${d.codigo}.`,
        d.actualizadoEn,
      );
    }
    if (d.clasificacion === "confidencial" || d.clasificacion === "reservado") {
      auditar(
        elegir(rng, perfilesActivos).id,
        "ver_sensible",
        "Documento",
        d.id,
        "Documentos",
        `Consulta de documento ${d.clasificacion}.`,
        restarDias(entero(rng, 1, 45)),
      );
    }
  });

  revisiones.forEach((r) => {
    auditar(
      r.revisorId,
      r.resultado === "aprobado" ? "aprobar" : "rechazar",
      "Documento",
      r.documentoId,
      "Control de calidad",
      r.resultado === "aprobado"
        ? "Documento aprobado en control de calidad."
        : `Documento devuelto: ${r.motivo}`,
      r.revisadaEn,
    );
  });

  movimientos.forEach((m) => {
    auditar(
      m.solicitanteId,
      "prestar",
      "Movimiento",
      m.id,
      "Préstamos",
      `Solicitud de préstamo de ${m.objetoDescripcion}.`,
      m.fechaSolicitud,
    );
    if (m.fechaDevolucion) {
      auditar(
        m.entregadoPorId ?? m.solicitanteId,
        "devolver",
        "Movimiento",
        m.id,
        "Préstamos",
        "Devolución registrada y ubicación restituida.",
        m.fechaDevolucion,
      );
    }
  });

  // Intentos denegados: dejan rastro igual que los exitosos.
  for (let i = 0; i < 6; i += 1) {
    auditar(
      elegir(rng, perfilesActivos).id,
      "denegado",
      "Documento",
      elegir(rng, documentos).id,
      "Documentos",
      "Acceso denegado por clasificación de seguridad superior a la del rol.",
      restarDias(entero(rng, 1, 60)),
      "denegado",
    );
  }

  auditoria.sort((a, b) => (a.fecha < b.fecha ? 1 : -1));

  return {
    expedientes,
    documentos,
    versiones,
    expedienteDocumentos,
    valoresMetadato,
    lotes,
    extracciones,
    revisiones,
    movimientos,
    notificaciones,
    busquedasGuardadas,
    auditoria,
  };
}
