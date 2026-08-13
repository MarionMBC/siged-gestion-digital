import { useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, FileWarning } from "lucide-react";
import type { Expediente } from "@/types/dominio";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { ListaDatos } from "@/components/comunes/ListaDatos";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { estadosExpediente } from "@/lib/estados";
import { formatearFecha, formatearNumero } from "@/lib/formato";
import { useDatosStore } from "@/store/datosStore";
import { useSesionStore } from "@/store/sesionStore";

const CRITERIOS = [
  "Folios completos y en orden correlativo",
  "Resolución mínima de 300 DPI",
  "Imágenes sin sesgo ni recortes",
  "Indexación coincide con el afiliado",
  "Texto OCR legible y verificado",
];

export function PanelRevision({ expediente }: { expediente: Expediente }) {
  const [marcados, setMarcados] = useState<string[]>([]);
  const [observacion, setObservacion] = useState("");
  const cambiarEstadoExpediente = useDatosStore((s) => s.cambiarEstadoExpediente);
  const nombre = useSesionStore((s) => s.nombre);

  const alternar = (criterio: string) =>
    setMarcados((prev) =>
      prev.includes(criterio) ? prev.filter((c) => c !== criterio) : [...prev, criterio],
    );

  const completos = marcados.length === CRITERIOS.length;

  const aprobar = () => {
    cambiarEstadoExpediente(expediente.id, "aprobado", nombre);
    setMarcados([]);
    setObservacion("");
    toast.success(`Expediente ${expediente.id} aprobado`, {
      description: "Queda habilitado para archivo final.",
    });
  };

  const observar = () => {
    cambiarEstadoExpediente(expediente.id, "observado", nombre);
    toast.warning(`Expediente ${expediente.id} observado`, {
      description: observacion || "Se remitió a reproceso de digitalización.",
    });
    setObservacion("");
  };

  return (
    <div className="space-y-5 rounded-xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="num font-display text-lg font-semibold text-foreground">{expediente.id}</p>
          <p className="truncate text-sm text-muted-foreground">{expediente.afiliadoNombre}</p>
        </div>
        <StatusBadge estado={expediente.estado} catalogo={estadosExpediente} />
      </div>

      <ListaDatos
        datos={[
          { etiqueta: "Folios", valor: <span className="num">{formatearNumero(expediente.totalFolios)}</span> },
          { etiqueta: "Documentos", valor: <span className="num">{expediente.totalDocumentos}</span> },
          { etiqueta: "Digitalizado por", valor: expediente.digitalizadoPor },
          {
            etiqueta: "Fecha de digitalización",
            valor: <span className="num">{formatearFecha(expediente.fechaDigitalizacion)}</span>,
          },
        ]}
      />

      <div className="space-y-3">
        <h3 className="text-sm font-medium text-foreground">Lista de verificación de calidad</h3>
        {CRITERIOS.map((criterio) => (
          <label key={criterio} className="flex items-start gap-3 text-sm text-foreground">
            <Checkbox
              checked={marcados.includes(criterio)}
              onCheckedChange={() => alternar(criterio)}
              aria-label={criterio}
            />
            <span className="leading-tight">{criterio}</span>
          </label>
        ))}
      </div>

      <Textarea
        value={observacion}
        onChange={(e) => setObservacion(e.target.value)}
        placeholder="Observación para reproceso (obligatoria al observar)"
        rows={3}
        aria-label="Observación de calidad"
      />

      <div className="flex flex-wrap gap-2">
        <Button variant="exito" onClick={aprobar} disabled={!completos}>
          <CheckCircle2 className="size-4" aria-hidden="true" />
          Aprobar expediente
        </Button>
        <Button variant="outline" onClick={observar} disabled={observacion.trim().length < 5}>
          <FileWarning className="size-4" aria-hidden="true" />
          Observar y devolver
        </Button>
      </div>
      {!completos && (
        <p className="text-xs text-muted-foreground">
          Marque los {CRITERIOS.length} criterios para habilitar la aprobación.
        </p>
      )}
    </div>
  );
}
