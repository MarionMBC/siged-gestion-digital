import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/comunes/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PanelTurnos } from "@/components/ventanilla/PanelTurnos";
import { PanelCitas } from "@/components/ventanilla/PanelCitas";
import { PanelRecepcion } from "@/components/ventanilla/PanelRecepcion";
import { DialogoNuevoTramite } from "@/components/tramites/DialogoNuevoTramite";

export const Route = createFileRoute("/_panel/ventanilla")({
  head: () => ({
    meta: [
      { title: "Ventanilla · SIGED INPREMA" },
      { name: "description", content: "Recepción y atención presencial de afiliados." },
      { property: "og:title", content: "Ventanilla · SIGED INPREMA" },
      { property: "og:description", content: "Recepción y atención presencial de afiliados." },
    ],
  }),
  component: Pagina,
});

function Pagina() {
  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Ventanilla"
        descripcion="Turnos, agenda de citas y recepción de documentación con acuse de recibo."
        migas={[{ etiqueta: "Panel", href: "/" }, { etiqueta: "Ventanilla" }]}
        acciones={<DialogoNuevoTramite />}
      />

      <Tabs defaultValue="turnos">
        <TabsList>
          <TabsTrigger value="turnos">Turnos</TabsTrigger>
          <TabsTrigger value="citas">Citas</TabsTrigger>
          <TabsTrigger value="recepcion">Recepción</TabsTrigger>
        </TabsList>
        <TabsContent value="turnos" className="pt-4">
          <PanelTurnos />
        </TabsContent>
        <TabsContent value="citas" className="pt-4">
          <PanelCitas />
        </TabsContent>
        <TabsContent value="recepcion" className="pt-4">
          <PanelRecepcion />
        </TabsContent>
      </Tabs>
    </div>
  );
}
