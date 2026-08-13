import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Users } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { EmptyState } from "@/components/comunes/EmptyState";
import { Paginacion } from "@/components/comunes/Paginacion";
import { BarraFiltrosAfiliados } from "@/components/afiliados/BarraFiltrosAfiliados";
import { DialogoAltaAfiliado } from "@/components/afiliados/DialogoAltaAfiliado";
import { TablaAfiliados, type CampoOrden } from "@/components/afiliados/TablaAfiliados";
import { TarjetasAfiliados } from "@/components/afiliados/TarjetasAfiliados";
import { useDatosStore } from "@/store/datosStore";
import { useFiltrosStore } from "@/store/filtrosStore";
import { formatearNumero } from "@/lib/formato";

const DESCRIPCION = "Padrón institucional de afiliados, beneficiarios y aportaciones.";
const POR_PAGINA = 10;

export const Route = createFileRoute("/_panel/afiliados/")({
  head: () => ({
    meta: [
      { title: "Afiliados · SIGED INPREMA" },
      { name: "description", content: DESCRIPCION },
      { property: "og:title", content: "Afiliados · SIGED INPREMA" },
      { property: "og:description", content: DESCRIPCION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Pagina,
});

function Pagina() {
  const afiliados = useDatosStore((s) => s.afiliados);
  const filtros = useFiltrosStore((s) => s.afiliados);
  const [orden, setOrden] = useState<CampoOrden>("nombre");
  const [ascendente, setAscendente] = useState(true);
  const [pagina, setPagina] = useState(1);

  const filtrados = useMemo(() => {
    const texto = filtros.busqueda.trim().toLowerCase();
    const lista = afiliados.filter((a) => {
      const nombre = `${a.nombres} ${a.apellidos}`.toLowerCase();
      const coincide =
        !texto ||
        nombre.includes(texto) ||
        a.identidad.toLowerCase().includes(texto) ||
        a.id.toLowerCase().includes(texto);
      return (
        coincide &&
        (filtros.estado === "todos" || a.estado === filtros.estado) &&
        (filtros.institucion === "todas" || a.institucion === filtros.institucion) &&
        (filtros.departamento === "todos" || a.departamento === filtros.departamento)
      );
    });

    return lista.sort((a, b) => {
      const factor = ascendente ? 1 : -1;
      if (orden === "nombre") {
        return factor * `${a.apellidos} ${a.nombres}`.localeCompare(`${b.apellidos} ${b.nombres}`);
      }
      return factor * (a[orden] - b[orden]);
    });
  }, [afiliados, filtros, orden, ascendente]);

  const paginaActual = Math.min(pagina, Math.max(1, Math.ceil(filtrados.length / POR_PAGINA)));
  const visibles = filtrados.slice((paginaActual - 1) * POR_PAGINA, paginaActual * POR_PAGINA);

  const ordenar = (campo: CampoOrden) => {
    if (campo === orden) setAscendente((v) => !v);
    else {
      setOrden(campo);
      setAscendente(campo === "nombre");
    }
    setPagina(1);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        titulo="Afiliados"
        descripcion={DESCRIPCION}
        migas={[{ etiqueta: "Inicio", href: "/" }, { etiqueta: "Afiliados" }]}
        acciones={
          <>
            <span className="num hidden text-xs text-muted-foreground md:inline">
              {formatearNumero(filtrados.length)} resultados
            </span>
            <DialogoAltaAfiliado />
          </>
        }
      />

      <BarraFiltrosAfiliados />

      {visibles.length === 0 ? (
        <EmptyState
          icono={Users}
          titulo="Sin afiliados que coincidan"
          descripcion="Ajuste los criterios de búsqueda o limpie los filtros aplicados."
        />
      ) : filtros.vista === "tabla" ? (
        <TablaAfiliados
          afiliados={visibles}
          orden={orden}
          ascendente={ascendente}
          onOrdenar={ordenar}
        />
      ) : (
        <TarjetasAfiliados afiliados={visibles} />
      )}

      {filtrados.length > 0 && (
        <Paginacion
          pagina={paginaActual}
          porPagina={POR_PAGINA}
          total={filtrados.length}
          onCambiar={setPagina}
        />
      )}
    </div>
  );
}
