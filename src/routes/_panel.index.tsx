import { createFileRoute } from "@tanstack/react-router";
import { Clock3, FileStack, ShieldCheck, Timer } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { KpiCard } from "@/components/comunes/KpiCard";
import { Button } from "@/components/ui/button";
import { ActividadReciente } from "@/components/panel/ActividadReciente";
import { BarrasAnalista } from "@/components/panel/BarrasAnalista";
import { BarrasTipoTramite } from "@/components/panel/BarrasTipoTramite";
import { DonaExpedientes } from "@/components/panel/DonaExpedientes";
import { GraficaProduccion } from "@/components/panel/GraficaProduccion";
import { LineaEtapas } from "@/components/panel/LineaEtapas";
import { MapaCalorDepartamentos } from "@/components/panel/MapaCalorDepartamentos";
import { TablaTramitesCriticos } from "@/components/panel/TablaTramitesCriticos";
import {
  SERIE_KPI_EXPEDIENTES,
  SERIE_KPI_SLA,
  SERIE_KPI_TIEMPO,
  SERIE_KPI_TRAMITES,
} from "@/data/series";
import { formatearFechaLarga } from "@/lib/formato";
import { useMontado } from "@/hooks/useMontado";

const DESCRIPCION =
  "Indicadores generales del Sistema Integral de Gestión de Expedientes Digitales.";

export const Route = createFileRoute("/_panel/")({
  head: () => ({
    meta: [
      { title: "Panel de control · SIGED INPREMA" },
      { name: "description", content: DESCRIPCION },
      { property: "og:title", content: "Panel de control · SIGED INPREMA" },
      { property: "og:description", content: DESCRIPCION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Pagina,
});

function Pagina() {
  const montado = useMontado();

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Panel de control"
        descripcion={DESCRIPCION}
        migas={[{ etiqueta: "Inicio" }, { etiqueta: "Panel de control" }]}
        acciones={
          <>
            <span className="hidden text-xs text-muted-foreground md:inline">
              {montado ? `Corte al ${formatearFechaLarga(new Date())}` : "\u00A0"}
            </span>
            <Button variant="institucional" size="sm">
              Exportar resumen
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          etiqueta="Expedientes digitalizados"
          valor={24187}
          icono={FileStack}
          variacion={3.2}
          serie={SERIE_KPI_EXPEDIENTES}
          destacada
        />
        <KpiCard
          etiqueta="Trámites en proceso"
          valor={342}
          icono={Clock3}
          variacion={-5.4}
          variacionPositivaEsBuena={false}
          serie={SERIE_KPI_TRAMITES}
        />
        <KpiCard
          etiqueta="Tiempo promedio de atención"
          valor={8.4}
          decimales={1}
          sufijo=" días"
          icono={Timer}
          variacion={-3.4}
          variacionPositivaEsBuena={false}
          serie={SERIE_KPI_TIEMPO}
        />
        <KpiCard
          etiqueta="Cumplimiento de plazos"
          valor={94.2}
          decimales={1}
          sufijo="%"
          icono={ShieldCheck}
          variacion={0.6}
          serie={SERIE_KPI_SLA}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <GraficaProduccion />
        <DonaExpedientes />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <LineaEtapas />
        <BarrasAnalista />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <BarrasTipoTramite />
        <MapaCalorDepartamentos />
        <ActividadReciente />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <TablaTramitesCriticos />
      </div>
    </div>
  );
}
