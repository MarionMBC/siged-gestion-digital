import type { Documento, Expediente } from "@/types/dominio";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ListaDatos } from "@/components/comunes/ListaDatos";
import { formatearFechaHora, formatearTamano } from "@/lib/formato";

interface PanelDocumentoProps {
  expediente: Expediente;
  documento: Documento;
}

export function PanelDocumento({ expediente, documento }: PanelDocumentoProps) {
  return (
    <Tabs defaultValue="metadatos" className="rounded-xl border border-border bg-card">
      <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 rounded-b-none border-b border-border bg-transparent p-2">
        <TabsTrigger value="metadatos">Metadatos</TabsTrigger>
        <TabsTrigger value="anotaciones">Anotaciones</TabsTrigger>
        <TabsTrigger value="historial">Historial</TabsTrigger>
        <TabsTrigger value="ocr">Texto OCR</TabsTrigger>
      </TabsList>

      <div className="max-h-[520px] overflow-y-auto p-4">
        <TabsContent value="metadatos">
          <ListaDatos
            columnas={1}
            datos={[
              { etiqueta: "Tipo documental", valor: documento.tipoDocumental },
              { etiqueta: "Formato", valor: documento.formato },
              { etiqueta: "Folios", valor: `${documento.folios} (desde el ${documento.paginaInicio})` },
              { etiqueta: "Peso", valor: formatearTamano(documento.tamanoKB) },
              { etiqueta: "Resolución", valor: `${documento.calidadDPI} DPI` },
              { etiqueta: "Versión", valor: `v${documento.version}` },
              { etiqueta: "Cargado por", valor: documento.cargadoPor },
              { etiqueta: "Fecha de carga", valor: formatearFechaHora(documento.fechaCarga) },
              { etiqueta: "Caja", valor: expediente.ubicacionFisica.caja },
            ]}
          />
        </TabsContent>

        <TabsContent value="anotaciones">
          <ul className="space-y-3 text-sm">
            <li className="rounded-lg border border-border p-3">
              <p className="text-foreground">
                Folio con sello institucional legible; se recomienda conservar la versión vigente.
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {documento.cargadoPor} · {formatearFechaHora(documento.fechaCarga)}
              </p>
            </li>
            <li className="rounded-lg border border-border p-3">
              <p className="text-foreground">
                Verificado contra el índice del expediente {expediente.id}.
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {expediente.digitalizadoPor} · Control de calidad
              </p>
            </li>
          </ul>
        </TabsContent>

        <TabsContent value="historial">
          <ol className="space-y-3 text-sm">
            <li className="border-l-2 border-border pl-3">
              <p className="text-foreground">Captura en estación de digitalización</p>
              <p className="text-xs text-muted-foreground">
                {expediente.digitalizadoPor} · {formatearFechaHora(expediente.fechaDigitalizacion)}
              </p>
            </li>
            <li className="border-l-2 border-border pl-3">
              <p className="text-foreground">Indexación y asignación de tipo documental</p>
              <p className="text-xs text-muted-foreground">
                {documento.cargadoPor} · {formatearFechaHora(documento.fechaCarga)}
              </p>
            </li>
            {expediente.fechaRevision && (
              <li className="border-l-2 border-primary pl-3">
                <p className="text-foreground">Revisión de control de calidad</p>
                <p className="text-xs text-muted-foreground">
                  {expediente.revisadoPor} · {formatearFechaHora(expediente.fechaRevision)}
                </p>
              </li>
            )}
          </ol>
        </TabsContent>

        <TabsContent value="ocr">
          {documento.ocr && documento.textoOCR ? (
            <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {documento.textoOCR}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              Este documento aún no cuenta con reconocimiento óptico de caracteres.
            </p>
          )}
        </TabsContent>
      </div>
    </Tabs>
  );
}
