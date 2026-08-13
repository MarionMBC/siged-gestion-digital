import { useRef, useState } from "react";
import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { ArrowRight, Upload } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { Dato, Seccion } from "@/components/comunes/Piezas";
import { TablaDatos, type ColumnaTabla } from "@/components/comunes/TablaDatos";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { estadosDocumento, estadosLote, estadosPrioridad } from "@/lib/estados";
import { formatearFecha, formatearTamano } from "@/lib/formato";
import { codigoUbicacion, nombreNodo, nombrePerfil, nombreUnidad } from "@/nucleo/consultas";
import { ESTADOS_LOTE, type Documento } from "@/nucleo/modelo";
import { puede } from "@/nucleo/permisos";
import { avanzarLote, crearDocumento } from "@/nucleo/repositorio";
import { useSesionStore } from "@/store/sesionStore";
import { useBase, useSigedStore } from "@/store/sigedStore";

export const Route = createFileRoute("/_panel/digitalizacion/$id")({
  component: DetalleLote,
  head: () => ({
    meta: [
      { title: "Lote de digitalización · SIGED" },
      { name: "description", content: "Carga de archivos y avance del lote por sus estados." },
    ],
  }),
});

function DetalleLote() {
  const { id } = useParams({ from: "/_panel/digitalizacion/$id" });
  const base = useBase((b) => b);
  const ejecutar = useSigedStore((s) => s.ejecutar);
  const rol = useSesionStore((s) => s.rol);
  const entrada = useRef<HTMLInputElement>(null);
  const [tipoDocumental, setTipoDocumental] = useState(base.tiposDocumentales[0]?.id ?? "");
  const [expedienteId, setExpedienteId] = useState("");

  const lote = base.lotes.find((l) => l.id === id);
  if (!lote) {
    return (
      <div className="rounded-xl border border-dashed border-border py-16 text-center">
        <p className="text-sm text-muted-foreground">El lote solicitado no existe.</p>
      </div>
    );
  }

  const documentos = base.documentos.filter((d) => d.loteId === lote.id);
  const indiceEstado = ESTADOS_LOTE.indexOf(lote.estado);
  const puedeOperar = puede(rol, "digitalizacion", "editar");

  const columnas: Array<ColumnaTabla<Documento>> = [
    {
      clave: "codigo",
      titulo: "Código",
      celda: (d) => <span className="num text-xs">{d.codigo}</span>,
    },
    {
      clave: "titulo",
      titulo: "Documento",
      celda: (d) => (
        <Link to={`/documentos/${d.id}` as never} className="text-sm text-primary hover:underline">
          {d.titulo}
        </Link>
      ),
    },
    {
      clave: "estado",
      titulo: "Estado",
      celda: (d) => <StatusBadge estado={d.estado} catalogo={estadosDocumento} />,
    },
    {
      clave: "paginas",
      titulo: "Págs.",
      alineacion: "derecha",
      celda: (d) => <span className="num text-xs">{d.paginas}</span>,
    },
    {
      clave: "tamano",
      titulo: "Tamaño",
      alineacion: "derecha",
      celda: (d) => <span className="num text-xs">{formatearTamano(d.tamanoKB)}</span>,
    },
  ];

  const cargarArchivos = (archivos: FileList | null) => {
    if (!archivos || archivos.length === 0) return;
    const permitidos = base.configuraciones[0]?.formatosPermitidos ?? [];
    const maximoKB = (base.configuraciones[0]?.tamanoMaximoMB ?? 25) * 1024;
    let cargados = 0;

    Array.from(archivos).forEach((archivo, indice) => {
      const extension = (archivo.name.split(".").pop() ?? "").toUpperCase();
      if (!permitidos.includes(extension)) return;
      const tamanoKB = Math.max(1, Math.round(archivo.size / 1024));
      if (tamanoKB > maximoKB) return;

      const tipo = base.tiposDocumentales.find((t) => t.id === tipoDocumental);
      const correlativo = base.documentos.length + indice + 1;
      ejecutar((c) =>
        crearDocumento(c, {
          codigo: `DOC-2026-${String(correlativo).padStart(5, "0")}`,
          titulo: archivo.name.replace(/\.[^.]+$/, ""),
          descripcion: `Cargado en el lote ${lote.codigo}.`,
          tipoDocumentalId: tipoDocumental,
          nodoClasificacionId: tipo?.nodoClasificacionId,
          unidadId: lote.unidadOrigenId,
          expedienteId: expedienteId || undefined,
          ubicacionId: lote.ubicacionId,
          loteId: lote.id,
          estado: "pendiente_indexacion",
          clasificacion: tipo?.clasificacionPorDefecto ?? "interno",
          fechaDocumento: new Date().toISOString(),
          fechaDigitalizacion: new Date().toISOString(),
          digitalizadorId: lote.responsableId,
          paginas: Math.max(1, Math.round(tamanoKB / 180)),
          formato: (extension === "JPEG" ? "JPEG" : extension) as Documento["formato"],
          tamanoKB,
          rutaArchivo: `${lote.organizacionId}/${lote.id}/${archivo.name}`,
          checksum: `sha256:${archivo.size.toString(16)}${archivo.name.length.toString(16)}`,
          textoOCR: undefined,
          observaciones: "",
          etiquetas: [],
        }),
      );
      cargados += 1;
    });

    if (cargados === 0) {
      ejecutar(() => {
        throw new Error(
          `Ningún archivo cumple los requisitos (${permitidos.join(", ")}, máx. ${
            base.configuraciones[0]?.tamanoMaximoMB
          } MB).`,
        );
      });
    }
    if (entrada.current) entrada.current.value = "";
  };

  return (
    <div className="space-y-5">
      <PageHeader
        titulo={`Lote ${lote.codigo}`}
        descripcion={lote.observaciones}
        migas={[
          { etiqueta: "Inicio", href: "/" },
          { etiqueta: "Digitalización", href: "/digitalizacion" },
          { etiqueta: lote.codigo },
        ]}
        acciones={
          <div className="flex items-center gap-2">
            <StatusBadge estado={lote.estado} catalogo={estadosLote} />
            {puedeOperar && lote.estado !== "archivado" && (
              <Button
                size="sm"
                className="gap-1.5"
                onClick={() => ejecutar((c) => avanzarLote(c, lote.id), "Lote avanzado")}
              >
                Avanzar etapa
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        }
      />

      <Seccion titulo="Recorrido del lote" descripcion="Diez estados, del recibo al archivo.">
        <ol className="flex flex-wrap gap-2">
          {ESTADOS_LOTE.map((estado, i) => (
            <li key={estado}>
              <span
                className={
                  i <= indiceEstado
                    ? "inline-flex items-center rounded-md bg-primary px-2 py-1 text-[11px] font-medium text-primary-foreground"
                    : "inline-flex items-center rounded-md bg-muted px-2 py-1 text-[11px] text-muted-foreground"
                }
              >
                {estadosLote[estado]?.etiqueta ?? estado}
              </span>
            </li>
          ))}
        </ol>
      </Seccion>

      <div className="grid gap-4 lg:grid-cols-3">
        <Seccion titulo="Datos del lote">
          <dl className="grid grid-cols-2 gap-3">
            <Dato etiqueta="Código">{lote.codigo}</Dato>
            <Dato etiqueta="Fecha">{formatearFecha(lote.fecha)}</Dato>
            <Dato etiqueta="Área origen">{nombreUnidad(base, lote.unidadOrigenId)}</Dato>
            <Dato etiqueta="Responsable">{nombrePerfil(base, lote.responsableId)}</Dato>
            <Dato etiqueta="Serie">{nombreNodo(base, lote.nodoClasificacionId)}</Dato>
            <Dato etiqueta="Ubicación">{codigoUbicacion(base, lote.ubicacionId)}</Dato>
            <Dato etiqueta="Prioridad">
              <StatusBadge estado={lote.prioridad} catalogo={estadosPrioridad} />
            </Dato>
            <Dato etiqueta="Esperados">{lote.documentosEsperados}</Dato>
          </dl>
        </Seccion>

        <div className="lg:col-span-2">
          <Seccion
            titulo="Cargar documentos"
            descripcion={`Se admiten ${base.configuraciones[0]?.formatosPermitidos.join(", ")} de hasta ${base.configuraciones[0]?.tamanoMaximoMB} MB.`}
          >
            {puedeOperar ? (
              <div className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Tipo documental de la carga</Label>
                    <Select value={tipoDocumental} onValueChange={setTipoDocumental}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {base.tiposDocumentales.map((t) => (
                          <SelectItem key={t.id} value={t.id}>
                            {t.nombre}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Expediente de destino (opcional)</Label>
                    <Select value={expedienteId} onValueChange={setExpedienteId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Sin expediente" />
                      </SelectTrigger>
                      <SelectContent>
                        {base.expedientes.slice(0, 60).map((e) => (
                          <SelectItem key={e.id} value={e.id}>
                            {e.codigo} — {e.personaNombre ?? e.asunto}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <label
                  htmlFor="archivos-lote"
                  className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/30 px-4 py-8 text-center transition-colors hover:border-primary/50 hover:bg-accent/30"
                >
                  <Upload className="size-6 text-muted-foreground" aria-hidden="true" />
                  <span className="text-sm font-medium text-foreground">
                    Seleccione o arrastre los archivos digitalizados
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Cada archivo genera un documento con su versión 1 y su registro de auditoría.
                  </span>
                  <input
                    ref={entrada}
                    id="archivos-lote"
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="sr-only"
                    onChange={(e) => cargarArchivos(e.target.files)}
                  />
                </label>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Su rol no permite cargar documentos en este lote.
              </p>
            )}
          </Seccion>
        </div>
      </div>

      <Seccion titulo={`Documentos del lote (${documentos.length})`}>
        <TablaDatos
          filas={documentos}
          columnas={columnas}
          claveFila={(d) => d.id}
          porPagina={10}
          vacio={{
            titulo: "Lote vacío",
            descripcion: "Todavía no se ha cargado ningún archivo en este lote.",
          }}
        />
      </Seccion>
    </div>
  );
}
