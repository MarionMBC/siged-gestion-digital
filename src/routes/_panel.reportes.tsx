import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/comunes/PageHeader";
import { Seccion } from "@/components/comunes/Piezas";
import { TablaDatos, type ColumnaTabla } from "@/components/comunes/TablaDatos";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatearFecha, formatearNumero } from "@/lib/formato";
import {
  digitalizacionMensual,
  documentosPorArea,
  documentosPorSerie,
  documentosPorTipo,
  nombrePerfil,
  nombreTipoDocumental,
  nombreUnidad,
  productividadPorDigitalizador,
  proyeccionRetencion,
  resumenCalidad,
} from "@/nucleo/consultas";
import { useBase } from "@/store/sigedStore";

export const Route = createFileRoute("/_panel/reportes")({
  component: Reportes,
  head: () => ({
    meta: [
      { title: "Reportes · SIGED" },
      { name: "description", content: "Reportes de gestión documental con exportación a CSV." },
    ],
  }),
});

type Fila = Record<string, string | number>;

function descargarCsv(nombre: string, columnas: string[], filas: Fila[]) {
  const escapar = (valor: string | number) => {
    const texto = String(valor ?? "");
    return /[",\n;]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
  };
  const contenido = [
    columnas.join(";"),
    ...filas.map((fila) => columnas.map((c) => escapar(fila[c] ?? "")).join(";")),
  ].join("\r\n");
  // BOM para que Excel en español respete los acentos.
  const blob = new Blob([`\ufeff${contenido}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = `${nombre}.csv`;
  enlace.click();
  URL.revokeObjectURL(url);
  toast.success(`Reporte exportado: ${nombre}.csv`);
}

function Reportes() {
  const base = useBase((b) => b);
  const [reporteId, setReporteId] = useState("avance");
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");

  const documentosFiltrados = useMemo(
    () =>
      base.documentos.filter((d) => {
        if (desde && d.fechaDigitalizacion < desde) return false;
        if (hasta && d.fechaDigitalizacion > `${hasta}T23:59:59.999Z`) return false;
        return true;
      }),
    [base.documentos, desde, hasta],
  );

  const reportes: Array<{
    clave: string;
    nombre: string;
    descripcion: string;
    columnas: string[];
    filas: Fila[];
  }> = [
    {
      clave: "avance",
      nombre: "Avance de digitalización",
      descripcion: "Documentos cargados, validados y archivados por mes.",
      columnas: ["mes", "digitalizados", "validados", "archivados"],
      filas: digitalizacionMensual(base) as unknown as Fila[],
    },
    {
      clave: "periodo",
      nombre: "Documentos por período",
      descripcion: "Detalle de los documentos en el rango de fechas seleccionado.",
      columnas: ["codigo", "titulo", "tipo", "area", "estado", "fecha"],
      filas: documentosFiltrados.map((d) => ({
        codigo: d.codigo,
        titulo: d.titulo,
        tipo: nombreTipoDocumental(base, d.tipoDocumentalId),
        area: nombreUnidad(base, d.unidadId),
        estado: d.estado,
        fecha: formatearFecha(d.fechaDigitalizacion),
      })),
    },
    {
      clave: "productividad",
      nombre: "Productividad por digitalizador",
      descripcion: "Volumen cargado por cada operador.",
      columnas: ["digitalizador", "documentos"],
      filas: productividadPorDigitalizador(base) as unknown as Fila[],
    },
    {
      clave: "calidad",
      nombre: "Control de calidad",
      descripcion: "Resultado de cada revisión registrada.",
      columnas: ["documento", "resultado", "revisor", "motivo", "fecha"],
      filas: base.revisiones.map((r) => ({
        documento: base.documentos.find((d) => d.id === r.documentoId)?.codigo ?? r.documentoId,
        resultado: r.resultado,
        revisor: nombrePerfil(base, r.revisorId),
        motivo: r.motivo,
        fecha: formatearFecha(r.revisadaEn),
      })),
    },
    {
      clave: "expedientes",
      nombre: "Expedientes completos e incompletos",
      descripcion: "Completitud calculada sobre el checklist obligatorio.",
      columnas: ["codigo", "titulo", "estado", "completitud", "area"],
      filas: base.expedientes.map((e) => ({
        codigo: e.codigo,
        titulo: e.titulo,
        estado: e.estado,
        completitud: `${e.completitud}%`,
        area: nombreUnidad(base, e.unidadId),
      })),
    },
    {
      clave: "area",
      nombre: "Documentos por área",
      descripcion: "Volumen por unidad organizativa responsable.",
      columnas: ["nombre", "cantidad"],
      filas: documentosPorArea(base) as unknown as Fila[],
    },
    {
      clave: "serie",
      nombre: "Documentos por serie",
      descripcion: "Volumen por serie documental.",
      columnas: ["nombre", "cantidad"],
      filas: documentosPorSerie(base) as unknown as Fila[],
    },
    {
      clave: "tipo",
      nombre: "Documentos por tipo documental",
      descripcion: "Volumen por tipo.",
      columnas: ["nombre", "cantidad"],
      filas: documentosPorTipo(base) as unknown as Fila[],
    },
    {
      clave: "archivo",
      nombre: "Archivo físico",
      descripcion: "Ocupación de cajas y carpetas.",
      columnas: ["codigo", "nivel", "estado", "documentos"],
      filas: base.ubicaciones
        .filter((u) => u.nivel === "caja" || u.nivel === "carpeta")
        .map((u) => ({
          codigo: u.codigoCompleto,
          nivel: u.nivel,
          estado: u.estado,
          documentos: base.documentos.filter((d) => d.ubicacionId === u.id).length,
        })),
    },
    {
      clave: "prestamos",
      nombre: "Préstamos",
      descripcion: "Todos los movimientos físicos registrados.",
      columnas: ["objeto", "estado", "solicitante", "salida", "compromiso", "devolucion"],
      filas: base.movimientos.map((m) => ({
        objeto: m.objetoDescripcion,
        estado: m.estado,
        solicitante: nombrePerfil(base, m.solicitanteId),
        salida: m.fechaSalida ? formatearFecha(m.fechaSalida) : "",
        compromiso: formatearFecha(m.fechaCompromiso),
        devolucion: m.fechaDevolucion ? formatearFecha(m.fechaDevolucion) : "",
      })),
    },
    {
      clave: "vencidos",
      nombre: "Préstamos vencidos",
      descripcion: "Sin devolución pasada la fecha comprometida.",
      columnas: ["objeto", "solicitante", "compromiso"],
      filas: base.movimientos
        .filter((m) => m.estado === "vencido")
        .map((m) => ({
          objeto: m.objetoDescripcion,
          solicitante: nombrePerfil(base, m.solicitanteId),
          compromiso: formatearFecha(m.fechaCompromiso),
        })),
    },
    {
      clave: "retencion",
      nombre: "Retención documental",
      descripcion: "Documentos ordenados por proximidad al fin del plazo de gestión.",
      columnas: ["codigo", "titulo", "serie", "fechaTransferencia", "diasRestantes", "disposicion"],
      filas: proyeccionRetencion(base)
        .slice(0, 400)
        .map((p) => ({
          codigo: p.codigo,
          titulo: p.titulo,
          serie: p.serie,
          fechaTransferencia: formatearFecha(p.fechaTransferencia),
          diasRestantes: p.diasRestantes,
          disposicion: p.disposicion,
        })),
    },
    {
      clave: "auditoria",
      nombre: "Auditoría",
      descripcion: "Bitácora completa de eventos.",
      columnas: ["fecha", "usuario", "accion", "entidad", "modulo", "resultado", "contexto"],
      filas: base.auditoria.slice(0, 500).map((a) => ({
        fecha: formatearFecha(a.fecha),
        usuario: a.usuarioNombre,
        accion: a.accion,
        entidad: a.entidad,
        modulo: a.modulo,
        resultado: a.resultado,
        contexto: a.contexto,
      })),
    },
  ];

  const reporte = reportes.find((r) => r.clave === reporteId) ?? reportes[0]!;
  const calidad = resumenCalidad(base);

  const columnas: Array<ColumnaTabla<Fila>> = reporte.columnas.map((clave) => ({
    clave,
    titulo: clave.charAt(0).toUpperCase() + clave.slice(1).replace(/([A-Z])/g, " $1"),
    orden: (fila) => fila[clave] ?? "",
    celda: (fila) => <span className="text-xs">{String(fila[clave] ?? "")}</span>,
  }));

  return (
    <div className="space-y-5">
      <PageHeader
        titulo="Reportes"
        descripcion="Doce reportes de gestión, todos calculados sobre los datos vivos del sistema."
        migas={[{ etiqueta: "Inicio", href: "/" }, { etiqueta: "Reportes" }]}
        acciones={
          <Button
            className="gap-1.5"
            onClick={() => descargarCsv(reporte.clave, reporte.columnas, reporte.filas)}
          >
            <Download className="size-4" aria-hidden="true" />
            Exportar CSV
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-4">
        <Seccion titulo="Documentos" descripcion="Total en el sistema.">
          <p className="num font-display text-2xl font-semibold">
            {formatearNumero(base.documentos.length)}
          </p>
        </Seccion>
        <Seccion titulo="Expedientes" descripcion="Total abiertos y cerrados.">
          <p className="num font-display text-2xl font-semibold">
            {formatearNumero(base.expedientes.length)}
          </p>
        </Seccion>
        <Seccion titulo="Tasa de aprobación" descripcion="Control de calidad.">
          <p className="num font-display text-2xl font-semibold">{calidad.tasaAprobacion}%</p>
        </Seccion>
        <Seccion titulo="Eventos auditados" descripcion="Bitácora acumulada.">
          <p className="num font-display text-2xl font-semibold">
            {formatearNumero(base.auditoria.length)}
          </p>
        </Seccion>
      </div>

      <Seccion titulo="Selección del reporte" descripcion={reporte.descripcion}>
        <div className="grid gap-3 md:grid-cols-3">
          <div className="space-y-1.5">
            <Label>Reporte</Label>
            <Select value={reporteId} onValueChange={setReporteId}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {reportes.map((r) => (
                  <SelectItem key={r.clave} value={r.clave}>
                    {r.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="desde-rep">Desde (aplica a «por período»)</Label>
            <Input
              id="desde-rep"
              type="date"
              value={desde}
              onChange={(e) => setDesde(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="hasta-rep">Hasta</Label>
            <Input
              id="hasta-rep"
              type="date"
              value={hasta}
              onChange={(e) => setHasta(e.target.value)}
            />
          </div>
        </div>
      </Seccion>

      <TablaDatos
        filas={reporte.filas}
        columnas={columnas}
        claveFila={(fila) => JSON.stringify(fila).slice(0, 80)}
        porPagina={15}
        vacio={{
          titulo: "Sin datos",
          descripcion: "Este reporte no arroja filas con los filtros actuales.",
        }}
      />
    </div>
  );
}
