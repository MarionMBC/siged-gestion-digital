import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { FileSearch } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { EmptyState } from "@/components/comunes/EmptyState";
import { Paginacion } from "@/components/comunes/Paginacion";
import { BarraFiltrosTramites } from "@/components/tramites/BarraFiltrosTramites";
import { DialogoNuevoTramite } from "@/components/tramites/DialogoNuevoTramite";
import { TableroKanban } from "@/components/tramites/TableroKanban";
import { TablaTramites } from "@/components/tramites/TablaTramites";
import { useDatosStore } from "@/store/datosStore";
import { useFiltrosStore } from "@/store/filtrosStore";

export const Route = createFileRoute("/_panel/tramites/")({
  head: () => ({
    meta: [
      { title: "Trámites · SIGED INJUPEM" },
      { name: "description", content: "Seguimiento de las solicitudes en curso." },
      { property: "og:title", content: "Trámites · SIGED INJUPEM" },
      { property: "og:description", content: "Seguimiento de las solicitudes en curso." },
    ],
  }),
  component: Pagina,
});

const POR_PAGINA = 12;

function Pagina() {
  const tramites = useDatosStore((s) => s.tramites);
  const filtros = useFiltrosStore((s) => s.tramites);
  const [pagina, setPagina] = useState(1);

  const filtrados = useMemo(() => {
    const texto = filtros.busqueda.trim().toLowerCase();
    return tramites.filter((t) => {
      if (filtros.estado !== "todos" && t.estado !== filtros.estado) return false;
      if (filtros.tipo !== "todos" && t.tipo !== filtros.tipo) return false;
      if (filtros.prioridad !== "todas" && t.prioridad !== filtros.prioridad) return false;
      if (!texto) return true;
      return (
        t.id.toLowerCase().includes(texto) ||
        t.afiliadoNombre.toLowerCase().includes(texto) ||
        t.afiliadoIdentidad.includes(texto) ||
        t.tipo.toLowerCase().includes(texto)
      );
    });
  }, [tramites, filtros]);

  const pagina_actual = Math.min(pagina, Math.max(1, Math.ceil(filtrados.length / POR_PAGINA)));
  const visibles = filtrados.slice((pagina_actual - 1) * POR_PAGINA, pagina_actual * POR_PAGINA);

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Trámites"
        descripcion="Bandeja institucional de solicitudes: arrastre las tarjetas para mover una solicitud de etapa."
        migas={[{ etiqueta: "Panel", href: "/" }, { etiqueta: "Trámites" }]}
        acciones={<DialogoNuevoTramite />}
      />

      <BarraFiltrosTramites />

      {filtrados.length === 0 ? (
        <EmptyState
          icono={FileSearch}
          titulo="Sin trámites que coincidan"
          descripcion="Ajuste los filtros o registre una nueva solicitud en ventanilla."
        />
      ) : filtros.vista === "kanban" ? (
        <TableroKanban tramites={filtrados} />
      ) : (
        <div className="space-y-3">
          <TablaTramites tramites={visibles} />
          <Paginacion
            pagina={pagina_actual}
            porPagina={POR_PAGINA}
            total={filtrados.length}
            onCambiar={setPagina}
          />
        </div>
      )}
    </div>
  );
}
