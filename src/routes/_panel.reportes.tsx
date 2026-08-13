import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { BarChart3, Clock, FileBarChart, LayoutGrid } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { KpiCard } from "@/components/comunes/KpiCard";
import { TarjetaGrafica } from "@/components/panel/TarjetaGrafica";
import { GraficaProduccion } from "@/components/panel/GraficaProduccion";
import { PanelReporte, type FilaReporte } from "@/components/reportes/PanelReporte";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { estadosExpediente, estadosTramite, resolverEstado } from "@/lib/estados";
import { useDatosStore } from "@/store/datosStore";

export const Route = createFileRoute("/_panel/reportes")({
  head: () => ({
    meta: [
      { title: "Reportes · SIGED INJUPEM" },
      { name: "description", content: "Reportes institucionales de producción, trámites y archivo." },
      { property: "og:title", content: "Reportes · SIGED INJUPEM" },
      {
        property: "og:description",
        content: "Reportes institucionales de producción, trámites y archivo.",
      },
    ],
  }),
  component: Pagina,
});

const REPORTES = [
  { valor: "tramites_estado", etiqueta: "Trámites por estado" },
  { valor: "tramites_tipo", etiqueta: "Trámites por tipo de servicio" },
  { valor: "expedientes_estado", etiqueta: "Expedientes por estado de calidad" },
  { valor: "expedientes_sede", etiqueta: "Expedientes por sede de custodia" },
  { valor: "produccion_analista", etiqueta: "Productividad por responsable" },
  { valor: "afiliados_departamento", etiqueta: "Afiliados por departamento" },
];

function agrupar(
  registros: string[],
  catalogo?: Parameters<typeof resolverEstado>[1],
): FilaReporte[] {
  const conteo = new Map<string, number>();
  registros.forEach((clave) => conteo.set(clave, (conteo.get(clave) ?? 0) + 1));
  const total = registros.length || 1;
  return [...conteo.entries()]
    .map(([clave, valor]) => ({
      clave: catalogo ? resolverEstado(clave, catalogo).etiqueta : clave,
      valor,
      porcentaje: (valor / total) * 100,
    }))
    .sort((a, b) => b.valor - a.valor);
}

function Pagina() {
  const tramites = useDatosStore((s) => s.tramites);
  const expedientes = useDatosStore((s) => s.expedientes);
  const afiliados = useDatosStore((s) => s.afiliados);
  const [reporte, setReporte] = useState("tramites_estado");

  const definicion = useMemo(() => {
    switch (reporte) {
      case "tramites_tipo":
        return {
          titulo: "Trámites por tipo de servicio",
          descripcion: "Distribución de solicitudes según el catálogo institucional de servicios.",
          columnaClave: "Tipo de trámite",
          columnaValor: "Solicitudes",
          filas: agrupar(tramites.map((t) => t.tipo)),
        };
      case "expedientes_estado":
        return {
          titulo: "Expedientes por estado de calidad",
          descripcion: "Situación de los expedientes digitales dentro del ciclo de control.",
          columnaClave: "Estado",
          columnaValor: "Expedientes",
          filas: agrupar(
            expedientes.map((e) => e.estado),
            estadosExpediente,
          ),
        };
      case "expedientes_sede":
        return {
          titulo: "Expedientes por sede de custodia",
          descripcion: "Volumen resguardado en cada sede del instituto.",
          columnaClave: "Sede",
          columnaValor: "Expedientes",
          filas: agrupar(expedientes.map((e) => e.ubicacionFisica.sede)),
        };
      case "produccion_analista":
        return {
          titulo: "Productividad por responsable",
          descripcion: "Trámites bajo responsabilidad de cada analista institucional.",
          columnaClave: "Responsable",
          columnaValor: "Trámites",
          filas: agrupar(tramites.map((t) => t.responsable)).slice(0, 12),
        };
      case "afiliados_departamento":
        return {
          titulo: "Afiliados por departamento",
          descripcion: "Cobertura territorial del padrón de afiliados.",
          columnaClave: "Departamento",
          columnaValor: "Afiliados",
          filas: agrupar(afiliados.map((a) => a.departamento)),
        };
      default:
        return {
          titulo: "Trámites por estado",
          descripcion: "Situación actual de las solicitudes en la bandeja institucional.",
          columnaClave: "Estado",
          columnaValor: "Trámites",
          filas: agrupar(
            tramites.map((t) => t.estado),
            estadosTramite,
          ),
        };
    }
  }, [reporte, tramites, expedientes, afiliados]);

  const slaPromedio =
    tramites.reduce((acc, t) => acc + t.slaPorcentaje, 0) / Math.max(1, tramites.length);
  const diasPromedio =
    tramites.reduce((acc, t) => acc + t.diasTranscurridos, 0) / Math.max(1, tramites.length);

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Reportes institucionales"
        descripcion="Consolidados de producción documental, gestión de trámites y cobertura del padrón."
        migas={[{ etiqueta: "Control" }, { etiqueta: "Reportes" }]}
        acciones={
          <Select value={reporte} onValueChange={setReporte}>
            <SelectTrigger className="w-72" aria-label="Reporte">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {REPORTES.map((r) => (
                <SelectItem key={r.valor} value={r.valor}>
                  {r.etiqueta}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard etiqueta="Trámites analizados" valor={tramites.length} icono={FileBarChart} />
        <KpiCard etiqueta="Expedientes digitales" valor={expedientes.length} icono={LayoutGrid} />
        <KpiCard
          etiqueta="Cumplimiento de plazo"
          valor={slaPromedio}
          decimales={1}
          sufijo="%"
          icono={BarChart3}
          destacada
        />
        <KpiCard
          etiqueta="Días promedio en gestión"
          valor={diasPromedio}
          decimales={1}
          icono={Clock}
        />
      </div>

      <PanelReporte
        titulo={definicion.titulo}
        descripcion={definicion.descripcion}
        columnaClave={definicion.columnaClave}
        columnaValor={definicion.columnaValor}
        filas={definicion.filas}
      />

      <TarjetaGrafica
        titulo="Producción documental"
        descripcion="Folios digitalizados, validados y archivados en los últimos 12 meses"
      >
        <GraficaProduccion />
      </TarjetaGrafica>
    </div>
  );
}
