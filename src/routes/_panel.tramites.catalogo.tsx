import { createFileRoute } from "@tanstack/react-router";
import { Clock, FileText } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { Badge } from "@/components/ui/badge";
import { TIPOS_TRAMITE } from "@/data/catalogos";
import { formatearNumero } from "@/lib/formato";
import { useDatosStore } from "@/store/datosStore";

export const Route = createFileRoute("/_panel/tramites/catalogo")({
  head: () => ({
    meta: [
      { title: "Catálogo de trámites · SIGED INPREMA" },
      {
        name: "description",
        content: "Tipos de trámite institucional, plazos y requisitos exigidos.",
      },
      { property: "og:title", content: "Catálogo de trámites · SIGED INPREMA" },
      {
        property: "og:description",
        content: "Tipos de trámite institucional, plazos y requisitos exigidos.",
      },
    ],
  }),
  component: Pagina,
});

const PLAZOS: Record<string, number> = {
  "Jubilación por Edad": 30,
  "Jubilación por Años de Servicio": 30,
  "Pensión por Invalidez": 45,
  "Pensión por Sobrevivencia": 45,
  "Devolución de Aportaciones": 20,
  "Préstamo Personal": 10,
  "Préstamo Hipotecario": 25,
  "Auxilio Fúnebre": 7,
  "Constancia de Afiliación": 2,
  "Constancia de No Cotización": 2,
  "Actualización de Beneficiarios": 5,
  "Reintegro al Sistema": 15,
};

function Pagina() {
  const tramites = useDatosStore((s) => s.tramites);

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Catálogo de trámites"
        descripcion="Servicios habilitados en ventanilla con su plazo legal de resolución."
        migas={[
          { etiqueta: "Panel", href: "/" },
          { etiqueta: "Trámites", href: "/tramites" },
          { etiqueta: "Catálogo" },
        ]}
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {TIPOS_TRAMITE.map((tipo) => {
          const activos = tramites.filter(
            (t) => t.tipo === tipo && !["cerrado", "rechazado"].includes(t.estado),
          ).length;
          return (
            <article
              key={tipo}
              className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4"
            >
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <FileText className="size-4 text-primary" aria-hidden="true" />
                </span>
                <h2 className="text-sm font-semibold text-foreground">{tipo}</h2>
              </div>
              <div className="mt-auto flex flex-wrap items-center gap-2">
                <Badge variant="suave" className="gap-1">
                  <Clock className="size-3.5" aria-hidden="true" />
                  <span className="num">{PLAZOS[tipo] ?? 15} días hábiles</span>
                </Badge>
                <Badge variant="neutro">
                  <span className="num">{formatearNumero(activos)} en curso</span>
                </Badge>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
