import { createFileRoute, Link } from "@tanstack/react-router";
import { FileQuestion, UserRound } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { EmptyState } from "@/components/comunes/EmptyState";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { ListaDatos } from "@/components/comunes/ListaDatos";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { IndicadorSla } from "@/components/tramites/IndicadorSla";
import { LineaTiempoTramite } from "@/components/tramites/LineaTiempoTramite";
import { RequisitosTramite } from "@/components/tramites/RequisitosTramite";
import { PanelResolucion } from "@/components/tramites/PanelResolucion";
import { estadosPrioridad, estadosTramite } from "@/lib/estados";
import { formatearFecha, formatearLempiras } from "@/lib/formato";
import { useTramite } from "@/store/datosStore";

export const Route = createFileRoute("/_panel/tramites/$id")({
  head: () => ({
    meta: [
      { title: "Detalle del trámite · SIGED INPREMA" },
      { name: "description", content: "Expediente de la solicitud y su ruta de aprobación." },
      { property: "og:title", content: "Detalle del trámite · SIGED INPREMA" },
      { property: "og:description", content: "Expediente de la solicitud y su ruta de aprobación." },
    ],
  }),
  component: Pagina,
});

function Pagina() {
  const { id } = Route.useParams();
  const tramite = useTramite(id);

  if (!tramite) {
    return (
      <EmptyState
        icono={FileQuestion}
        titulo="Trámite no encontrado"
        descripcion={`No existe una solicitud con el número ${id}.`}
        accion={
          <Button asChild variant="outline">
            <Link to="/tramites">Volver a la bandeja</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        titulo={tramite.tipo}
        descripcion={`Solicitud ${tramite.id} · ${tramite.afiliadoNombre}`}
        migas={[
          { etiqueta: "Panel", href: "/" },
          { etiqueta: "Trámites", href: "/tramites" },
          { etiqueta: tramite.id },
        ]}
        acciones={
          <Button asChild variant="outline">
            <Link to="/afiliados/$id" params={{ id: tramite.afiliadoId }}>
              <UserRound className="size-4" aria-hidden="true" />
              Ver afiliado
            </Link>
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge estado={tramite.estado} catalogo={estadosTramite} />
        <StatusBadge estado={tramite.prioridad} catalogo={estadosPrioridad} />
        <span className="text-sm text-muted-foreground">{tramite.etapaActual}</span>
        <div className="ml-auto w-48">
          <IndicadorSla porcentaje={tramite.slaPorcentaje} />
        </div>
      </div>

      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="requisitos">Requisitos</TabsTrigger>
          <TabsTrigger value="ruta">Hoja de ruta</TabsTrigger>
          <TabsTrigger value="resolucion">Resolución</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="pt-4">
          <ListaDatos
            datos={[
              { etiqueta: "Número", valor: <span className="num">{tramite.id}</span> },
              { etiqueta: "Tipo", valor: tramite.tipo },
              { etiqueta: "Afiliado", valor: tramite.afiliadoNombre },
              {
                etiqueta: "Identidad",
                valor: <span className="num">{tramite.afiliadoIdentidad}</span>,
              },
              { etiqueta: "Sede", valor: tramite.sede },
              { etiqueta: "Responsable", valor: tramite.responsable },
              {
                etiqueta: "Fecha de recepción",
                valor: <span className="num">{formatearFecha(tramite.fechaRecepcion)}</span>,
              },
              {
                etiqueta: "Fecha límite",
                valor: <span className="num">{formatearFecha(tramite.fechaLimite)}</span>,
              },
              {
                etiqueta: "Días transcurridos",
                valor: <span className="num">{tramite.diasTranscurridos}</span>,
              },
              {
                etiqueta: "Monto estimado",
                valor:
                  tramite.montoEstimado === undefined ? (
                    "No aplica"
                  ) : (
                    <span className="num">{formatearLempiras(tramite.montoEstimado)}</span>
                  ),
              },
            ]}
          />
        </TabsContent>

        <TabsContent value="requisitos" className="pt-4">
          <RequisitosTramite tramiteId={tramite.id} requisitos={tramite.requisitos} />
        </TabsContent>

        <TabsContent value="ruta" className="pt-4">
          <LineaTiempoTramite historial={tramite.historial} />
        </TabsContent>

        <TabsContent value="resolucion" className="pt-4">
          <PanelResolucion tramiteId={tramite.id} estado={tramite.estado} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
