import { createFileRoute } from "@tanstack/react-router";
import { UserSearch } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { EmptyState } from "@/components/comunes/EmptyState";
import { AvatarUser } from "@/components/comunes/AvatarUser";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { KpiCard } from "@/components/comunes/KpiCard";
import { PestanasAfiliado } from "@/components/afiliados/PestanasAfiliado";
import { useAfiliado } from "@/store/datosStore";
import { estadosAfiliado } from "@/lib/estados";
import { formatearIdentidad } from "@/lib/formato";
import { CalendarDays, Coins, FileStack, Percent } from "lucide-react";

export const Route = createFileRoute("/_panel/afiliados/$id")({
  head: () => ({
    meta: [
      { title: "Ficha del afiliado · SIGED INPREMA" },
      { name: "description", content: "Ficha 360 del afiliado: datos, aportaciones y trámites." },
      { property: "og:title", content: "Ficha del afiliado · SIGED INPREMA" },
      {
        property: "og:description",
        content: "Ficha 360 del afiliado: datos, aportaciones y trámites.",
      },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Pagina,
});

function Pagina() {
  const { id } = Route.useParams();
  const afiliado = useAfiliado(id);

  if (!afiliado) {
    return (
      <EmptyState
        icono={UserSearch}
        titulo="Afiliado no encontrado"
        descripcion={`No existe un registro con el código ${id} en el padrón institucional.`}
      />
    );
  }

  const nombre = `${afiliado.nombres} ${afiliado.apellidos}`;

  return (
    <div className="space-y-5">
      <PageHeader
        titulo={nombre}
        descripcion={`${afiliado.cargo} · ${afiliado.institucion}`}
        migas={[
          { etiqueta: "Inicio", href: "/" },
          { etiqueta: "Afiliados", href: "/afiliados" },
          { etiqueta: afiliado.id },
        ]}
        acciones={<StatusBadge estado={afiliado.estado} catalogo={estadosAfiliado} />}
      />

      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-card p-5">
        <AvatarUser nombre={nombre} tamano="xl" />
        <div className="min-w-0">
          <p className="num text-sm text-muted-foreground">
            Identidad {formatearIdentidad(afiliado.identidad)}
          </p>
          <p className="num text-sm text-muted-foreground">Código {afiliado.id}</p>
          <p className="text-sm text-muted-foreground">
            {afiliado.municipio}, {afiliado.departamento}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard etiqueta="Años de servicio" valor={afiliado.anosServicio} icono={CalendarDays} />
        <KpiCard
          etiqueta="Aportación mensual"
          valor={afiliado.aportacionMensual}
          decimales={2}
          icono={Coins}
        />
        <KpiCard
          etiqueta="Total aportado"
          valor={afiliado.totalAportado}
          decimales={2}
          icono={FileStack}
        />
        <KpiCard
          etiqueta="Completitud del expediente"
          valor={afiliado.completitudExpediente}
          sufijo="%"
          icono={Percent}
        />
      </div>

      <PestanasAfiliado afiliado={afiliado} />
    </div>
  );
}
