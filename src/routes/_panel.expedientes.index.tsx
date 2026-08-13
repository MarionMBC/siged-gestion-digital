import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { FolderSearch, Search } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { EmptyState } from "@/components/comunes/EmptyState";
import { Paginacion } from "@/components/comunes/Paginacion";
import { TablaExpedientes } from "@/components/expedientes/TablaExpedientes";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDatosStore } from "@/store/datosStore";
import { estadosExpediente } from "@/lib/estados";
import { SEDES } from "@/data/catalogos";
import { formatearNumero } from "@/lib/formato";

const DESCRIPCION = "Acervo digital de expedientes con su ubicación física y estado de calidad.";
const POR_PAGINA = 10;

export const Route = createFileRoute("/_panel/expedientes/")({
  head: () => ({
    meta: [
      { title: "Expedientes · SIGED INJUPEM" },
      { name: "description", content: DESCRIPCION },
      { property: "og:title", content: "Expedientes · SIGED INJUPEM" },
      { property: "og:description", content: DESCRIPCION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Pagina,
});

function Pagina() {
  const expedientes = useDatosStore((s) => s.expedientes);
  const [busqueda, setBusqueda] = useState("");
  const [estado, setEstado] = useState("todos");
  const [sede, setSede] = useState("todas");
  const [pagina, setPagina] = useState(1);

  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return expedientes.filter(
      (e) =>
        (!texto ||
          e.id.toLowerCase().includes(texto) ||
          e.afiliadoNombre.toLowerCase().includes(texto) ||
          e.ubicacionFisica.caja.toLowerCase().includes(texto)) &&
        (estado === "todos" || e.estado === estado) &&
        (sede === "todas" || e.ubicacionFisica.sede === sede),
    );
  }, [expedientes, busqueda, estado, sede]);

  const paginaActual = Math.min(pagina, Math.max(1, Math.ceil(filtrados.length / POR_PAGINA)));
  const visibles = filtrados.slice((paginaActual - 1) * POR_PAGINA, paginaActual * POR_PAGINA);

  return (
    <div className="space-y-5">
      <PageHeader
        titulo="Expedientes"
        descripcion={DESCRIPCION}
        migas={[{ etiqueta: "Inicio", href: "/" }, { etiqueta: "Expedientes" }]}
        acciones={
          <span className="num text-xs text-muted-foreground">
            {formatearNumero(filtrados.length)} expedientes
          </span>
        }
      />

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3">
        <div className="relative min-w-[240px] flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={busqueda}
            onChange={(e) => {
              setBusqueda(e.target.value);
              setPagina(1);
            }}
            placeholder="Buscar por expediente, afiliado o caja"
            className="pl-9"
            aria-label="Buscar expedientes"
          />
        </div>
        <Select
          value={estado}
          onValueChange={(v) => {
            setEstado(v);
            setPagina(1);
          }}
        >
          <SelectTrigger className="w-[180px]" aria-label="Estado del expediente">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos los estados</SelectItem>
            {Object.entries(estadosExpediente).map(([clave, def]) => (
              <SelectItem key={clave} value={clave}>
                {def.etiqueta}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={sede}
          onValueChange={(v) => {
            setSede(v);
            setPagina(1);
          }}
        >
          <SelectTrigger className="w-[180px]" aria-label="Sede">
            <SelectValue placeholder="Sede" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas las sedes</SelectItem>
            {SEDES.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {visibles.length === 0 ? (
        <EmptyState
          icono={FolderSearch}
          titulo="Sin expedientes que coincidan"
          descripcion="Modifique la búsqueda o cambie los filtros de estado y sede."
        />
      ) : (
        <TablaExpedientes expedientes={visibles} />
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
