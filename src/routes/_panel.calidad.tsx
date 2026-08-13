import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, FileWarning, Gauge, Hourglass } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { KpiCard } from "@/components/comunes/KpiCard";
import { EmptyState } from "@/components/comunes/EmptyState";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { PanelRevision } from "@/components/calidad/PanelRevision";
import { Button } from "@/components/ui/button";
import { estadosExpediente } from "@/lib/estados";
import { formatearNumero } from "@/lib/formato";
import { useDatosStore } from "@/store/datosStore";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_panel/calidad")({
  head: () => ({
    meta: [
      { title: "Control de calidad · SIGED INJUPEM" },
      { name: "description", content: "Revisión de folios digitalizados y reprocesos." },
      { property: "og:title", content: "Control de calidad · SIGED INJUPEM" },
      { property: "og:description", content: "Revisión de folios digitalizados y reprocesos." },
    ],
  }),
  component: Pagina,
});

function Pagina() {
  const expedientes = useDatosStore((s) => s.expedientes);
  const [seleccion, setSeleccion] = useState<string | null>(null);

  const cola = useMemo(
    () => expedientes.filter((e) => e.estado === "en_calidad" || e.estado === "observado"),
    [expedientes],
  );
  const actual = cola.find((e) => e.id === seleccion) ?? cola[0];

  const aprobados = expedientes.filter((e) => e.estado === "aprobado").length;
  const observados = expedientes.filter((e) => e.estado === "observado").length;
  const tasa = expedientes.length === 0 ? 0 : (aprobados / expedientes.length) * 100;

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Control de calidad"
        descripcion="Revisión de folios digitalizados, aprobación institucional y devolución a reproceso."
        migas={[{ etiqueta: "Expedientes" }, { etiqueta: "Control de calidad" }]}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard etiqueta="En cola de revisión" valor={cola.length} icono={Hourglass} />
        <KpiCard etiqueta="Aprobados" valor={aprobados} icono={CheckCircle2} />
        <KpiCard etiqueta="Observados" valor={observados} icono={FileWarning} />
        <KpiCard etiqueta="Tasa de aprobación" valor={tasa} decimales={1} sufijo="%" icono={Gauge} destacada />
      </div>

      {cola.length === 0 ? (
        <EmptyState
          icono={CheckCircle2}
          titulo="Cola de calidad al día"
          descripcion="No hay expedientes pendientes de revisión en este momento."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
          <div className="space-y-2 rounded-xl border border-border bg-card p-3">
            <p className="px-2 pb-1 text-xs uppercase tracking-wide text-muted-foreground">
              Cola de revisión ({cola.length})
            </p>
            <div className="max-h-[560px] space-y-1 overflow-y-auto pr-1">
              {cola.map((e) => (
                <Button
                  key={e.id}
                  variant="ghost"
                  onClick={() => setSeleccion(e.id)}
                  className={cn(
                    "h-auto w-full flex-col items-start gap-1 px-3 py-2 text-left",
                    actual?.id === e.id && "bg-primary-soft text-primary",
                  )}
                >
                  <span className="num text-sm font-medium">{e.id}</span>
                  <span className="w-full truncate text-xs text-muted-foreground">
                    {e.afiliadoNombre}
                  </span>
                  <span className="flex items-center gap-2">
                    <StatusBadge estado={e.estado} catalogo={estadosExpediente} sinIcono />
                    <span className="num text-xs text-muted-foreground">
                      {formatearNumero(e.totalFolios)} folios
                    </span>
                  </span>
                </Button>
              ))}
            </div>
          </div>

          {actual && <PanelRevision key={actual.id} expediente={actual} />}
        </div>
      )}
    </div>
  );
}
