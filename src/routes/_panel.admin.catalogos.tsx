import { createFileRoute } from "@tanstack/react-router";
import { Database, ListChecks, Layers, MapPin } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { KpiCard } from "@/components/comunes/KpiCard";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  CARGOS,
  CAUSALES_RECHAZO,
  DEPARTAMENTOS,
  ESTACIONES,
  INSTITUCIONES,
  MUNICIPIOS,
  PARENTESCOS,
  SEDES,
  TIEMPO_ESTANDAR_ESTACION,
  TIPOS_DOCUMENTALES,
  TIPOS_TRAMITE,
} from "@/data/catalogos";
import { formatearDuracion } from "@/lib/formato";

export const Route = createFileRoute("/_panel/admin/catalogos")({
  head: () => ({
    meta: [
      { title: "Catálogos maestros · SIGED INPREMA" },
      { name: "description", content: "Parámetros institucionales: trámites, estaciones, territorio y documentos." },
      { property: "og:title", content: "Catálogos maestros · SIGED INPREMA" },
      {
        property: "og:description",
        content: "Parámetros institucionales: trámites, estaciones, territorio y documentos.",
      },
    ],
  }),
  component: Pagina,
});

function TablaSimple({
  encabezado,
  filas,
}: {
  encabezado: string[];
  filas: (string | number)[][];
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            {encabezado.map((titulo, i) => (
              <TableHead key={titulo} className={i === 0 ? "" : "text-right"}>
                {titulo}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {filas.map((fila) => (
            <TableRow key={String(fila[0])}>
              {fila.map((celda, i) => (
                <TableCell
                  key={`${String(fila[0])}-${i}`}
                  className={
                    i === 0
                      ? "text-sm font-medium text-foreground"
                      : "num text-right text-sm text-muted-foreground"
                  }
                >
                  {celda}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function Nube({ valores }: { valores: readonly string[] }) {
  return (
    <div className="flex flex-wrap gap-2 rounded-lg border border-border bg-card p-4">
      {valores.map((valor) => (
        <Badge key={valor} variant="suave" className="text-xs">
          {valor}
        </Badge>
      ))}
    </div>
  );
}

function Pagina() {
  const municipios = Object.values(MUNICIPIOS).reduce((a, m) => a + m.length, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Catálogos maestros"
        descripcion="Parámetros institucionales que alimentan trámites, digitalización y territorio."
        migas={[{ etiqueta: "Administración" }, { etiqueta: "Catálogos" }]}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard etiqueta="Tipos de trámite" valor={TIPOS_TRAMITE.length} icono={ListChecks} />
        <KpiCard etiqueta="Estaciones documentales" valor={ESTACIONES.length} icono={Layers} />
        <KpiCard etiqueta="Tipos documentales" valor={TIPOS_DOCUMENTALES.length} icono={Database} />
        <KpiCard etiqueta="Municipios cubiertos" valor={municipios} icono={MapPin} destacada />
      </div>

      <Tabs defaultValue="tramites" className="space-y-4">
        <TabsList className="flex-wrap">
          <TabsTrigger value="tramites">Trámites</TabsTrigger>
          <TabsTrigger value="estaciones">Estaciones</TabsTrigger>
          <TabsTrigger value="documentos">Documentos</TabsTrigger>
          <TabsTrigger value="territorio">Territorio</TabsTrigger>
          <TabsTrigger value="institucional">Institucional</TabsTrigger>
        </TabsList>

        <TabsContent value="tramites" className="space-y-4">
          <Nube valores={TIPOS_TRAMITE} />
          <div>
            <h2 className="mb-2 font-display text-sm font-semibold text-foreground">
              Causales de denegación
            </h2>
            <Nube valores={CAUSALES_RECHAZO} />
          </div>
        </TabsContent>

        <TabsContent value="estaciones">
          <TablaSimple
            encabezado={["Estación documental", "Tiempo estándar"]}
            filas={ESTACIONES.map((e) => [
              e,
              formatearDuracion(TIEMPO_ESTANDAR_ESTACION[e] ?? 0),
            ])}
          />
        </TabsContent>

        <TabsContent value="documentos" className="space-y-4">
          <Nube valores={TIPOS_DOCUMENTALES} />
          <div>
            <h2 className="mb-2 font-display text-sm font-semibold text-foreground">Parentescos</h2>
            <Nube valores={PARENTESCOS} />
          </div>
        </TabsContent>

        <TabsContent value="territorio">
          <TablaSimple
            encabezado={["Departamento", "Municipios registrados"]}
            filas={DEPARTAMENTOS.map((d) => [d, (MUNICIPIOS[d] ?? []).length])}
          />
        </TabsContent>

        <TabsContent value="institucional" className="space-y-4">
          <div>
            <h2 className="mb-2 font-display text-sm font-semibold text-foreground">Sedes</h2>
            <Nube valores={SEDES} />
          </div>
          <div>
            <h2 className="mb-2 font-display text-sm font-semibold text-foreground">
              Instituciones aportantes
            </h2>
            <Nube valores={INSTITUCIONES} />
          </div>
          <div>
            <h2 className="mb-2 font-display text-sm font-semibold text-foreground">Cargos</h2>
            <Nube valores={CARGOS} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
