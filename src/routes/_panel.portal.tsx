import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Circle, FileSearch, Search, ShieldCheck } from "lucide-react";
import type { Tramite } from "@/types/dominio";
import { PageHeader } from "@/components/comunes/PageHeader";
import { EmptyState } from "@/components/comunes/EmptyState";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { QrCode } from "@/components/comunes/QrCode";
import { ListaDatos } from "@/components/comunes/ListaDatos";
import { LineaTiempoTramite } from "@/components/tramites/LineaTiempoTramite";
import { IndicadorSla } from "@/components/tramites/IndicadorSla";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatearFecha, enmascararIdentidad } from "@/lib/formato";
import { useMontado } from "@/hooks/useMontado";
import { useDatosStore } from "@/store/datosStore";

export const Route = createFileRoute("/_panel/portal")({
  head: () => ({
    meta: [
      { title: "Portal del afiliado · SIGED INPREMA" },
      {
        name: "description",
        content: "Consulta pública del estado de un trámite con número de solicitud e identidad.",
      },
      { property: "og:title", content: "Portal del afiliado · SIGED INPREMA" },
      {
        property: "og:description",
        content: "Consulta pública del estado de un trámite con número de solicitud e identidad.",
      },
    ],
  }),
  component: Pagina,
});

function Pagina() {
  const montado = useMontado();
  const tramites = useDatosStore((s) => s.tramites);
  const [numero, setNumero] = useState("");
  const [identidad, setIdentidad] = useState("");
  const [consultado, setConsultado] = useState(false);
  const [resultado, setResultado] = useState<Tramite | undefined>(undefined);

  const ejemplo = tramites[0];

  const consultar = () => {
    const clave = numero.trim().toUpperCase();
    const doc = identidad.replace(/\D/g, "");
    const encontrado = tramites.find(
      (t) =>
        t.id.toUpperCase() === clave &&
        (doc.length === 0 || t.afiliadoIdentidad.replace(/\D/g, "") === doc),
    );
    setResultado(encontrado);
    setConsultado(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Portal del afiliado"
        descripcion="Consulta del estado de una solicitud sin necesidad de acudir a ventanilla."
        migas={[{ etiqueta: "Servicios" }, { etiqueta: "Portal del afiliado" }]}
      />

      <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
        <section className="space-y-4 rounded-lg border border-border bg-card p-5">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Search className="size-4 text-primary" aria-hidden="true" />
            Consulta de trámite
          </div>
          <div className="space-y-2">
            <Label htmlFor="portal-numero">Número de solicitud</Label>
            <Input
              id="portal-numero"
              value={numero}
              onChange={(e) => setNumero(e.target.value)}
              placeholder={ejemplo?.id ?? "TRM-2026-0001"}
              className="num"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="portal-identidad">Número de identidad (opcional)</Label>
            <Input
              id="portal-identidad"
              value={identidad}
              onChange={(e) => setIdentidad(e.target.value)}
              placeholder="0801-1985-01234"
              className="num"
            />
          </div>
          <Button className="w-full" onClick={consultar} disabled={numero.trim().length < 4}>
            Consultar estado
          </Button>
          <p className="rounded-md bg-muted p-3 text-xs text-muted-foreground">
            Sus datos personales se muestran parcialmente por protección de información. Para copias
            certificadas acuda a la sede correspondiente con su identidad vigente.
          </p>
          {ejemplo && (
            <button
              type="button"
              className="num text-xs text-primary underline-offset-2 hover:underline"
              onClick={() => {
                setNumero(ejemplo.id);
                setIdentidad("");
              }}
            >
              Usar solicitud de ejemplo: {ejemplo.id}
            </button>
          )}
        </section>

        <section className="space-y-6">
          {!consultado && (
            <EmptyState
              icono={FileSearch}
              titulo="Ingrese su número de solicitud"
              descripcion="Encontrará el número en el acuse de recibo entregado en ventanilla."
            />
          )}

          {consultado && !resultado && (
            <EmptyState
              icono={FileSearch}
              titulo="No se encontró la solicitud"
              descripcion="Verifique el número de solicitud y el número de identidad ingresados."
            />
          )}

          {resultado && (
            <>
              <div className="rounded-lg border border-border bg-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 space-y-1">
                    <p className="num text-xs text-muted-foreground">{resultado.id}</p>
                    <h2 className="font-display text-xl font-semibold text-foreground">
                      {resultado.tipo}
                    </h2>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <StatusBadge estado={resultado.estado} />
                      <span className="text-xs text-muted-foreground">
                        Etapa actual: {resultado.etapaActual}
                      </span>
                    </div>
                  </div>
                  <QrCode valor={`INPREMA|${resultado.id}`} tamano={92} />
                </div>

                <div className="mt-5 border-t border-border pt-5">
                  <ListaDatos
                    columnas={3}
                    datos={[
                      { etiqueta: "Solicitante", valor: resultado.afiliadoNombre },
                      {
                        etiqueta: "Identidad",
                        valor: (
                          <span className="num">
                            {enmascararIdentidad(resultado.afiliadoIdentidad)}
                          </span>
                        ),
                      },
                      {
                        etiqueta: "Fecha de recepción",
                        valor: (
                          <span className="num">
                            {montado ? formatearFecha(resultado.fechaRecepcion) : ""}
                          </span>
                        ),
                      },
                      {
                        etiqueta: "Fecha límite institucional",
                        valor: (
                          <span className="num">
                            {montado ? formatearFecha(resultado.fechaLimite) : ""}
                          </span>
                        ),
                      },
                      { etiqueta: "Sede de atención", valor: resultado.sede },
                      { etiqueta: "Prioridad", valor: <StatusBadge estado={resultado.prioridad} /> },
                    ]}
                  />
                  <div className="mt-5 max-w-md">
                    <IndicadorSla porcentaje={resultado.slaPorcentaje} />
                  </div>
                </div>
              </div>

              <div className="grid gap-6 xl:grid-cols-2">
                <div className="rounded-lg border border-border bg-card p-5">
                  <h3 className="mb-4 flex items-center gap-2 font-display text-sm font-semibold text-foreground">
                    <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
                    Requisitos presentados
                  </h3>
                  <ul className="space-y-2">
                    {resultado.requisitos.map((requisito) => (
                      <li key={requisito.nombre} className="flex items-start gap-2 text-sm">
                        {requisito.entregado ? (
                          <CheckCircle2
                            className="mt-0.5 size-4 shrink-0 text-success"
                            aria-hidden="true"
                          />
                        ) : (
                          <Circle
                            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                            aria-hidden="true"
                          />
                        )}
                        <span
                          className={
                            requisito.entregado ? "text-foreground" : "text-muted-foreground"
                          }
                        >
                          {requisito.nombre}
                          {requisito.obligatorio && !requisito.entregado && (
                            <span className="ml-1 text-xs text-destructive">(pendiente)</span>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-border bg-card p-5">
                  <h3 className="mb-4 font-display text-sm font-semibold text-foreground">
                    Avance de la solicitud
                  </h3>
                  <LineaTiempoTramite historial={resultado.historial} />
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
