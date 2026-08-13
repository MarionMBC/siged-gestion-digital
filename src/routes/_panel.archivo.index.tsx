import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Archive, Boxes, Layers, Search } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { KpiCard } from "@/components/comunes/KpiCard";
import { EmptyState } from "@/components/comunes/EmptyState";
import { Paginacion } from "@/components/comunes/Paginacion";
import { TarjetaCaja } from "@/components/archivo/TarjetaCaja";
import { DialogoNuevaCaja } from "@/components/archivo/DialogoNuevaCaja";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SEDES } from "@/data/catalogos";
import { useDatosStore } from "@/store/datosStore";

export const Route = createFileRoute("/_panel/archivo/")({
  head: () => ({
    meta: [
      { title: "Archivo físico · SIGED INPREMA" },
      { name: "description", content: "Cajas, estantes y ubicación de expedientes." },
      { property: "og:title", content: "Archivo físico · SIGED INPREMA" },
      { property: "og:description", content: "Cajas, estantes y ubicación de expedientes." },
    ],
  }),
  component: Pagina,
});

const POR_PAGINA = 12;

function Pagina() {
  const cajas = useDatosStore((s) => s.cajas);
  const [texto, setTexto] = useState("");
  const [sede, setSede] = useState("todas");
  const [estado, setEstado] = useState("todos");
  const [pagina, setPagina] = useState(1);

  const filtradas = useMemo(() => {
    const q = texto.trim().toLowerCase();
    return cajas.filter(
      (c) =>
        (!q ||
          c.id.toLowerCase().includes(q) ||
          c.estante.toLowerCase().includes(q) ||
          c.deposito.toLowerCase().includes(q)) &&
        (sede === "todas" || c.sede === sede) &&
        (estado === "todos" || c.estado === estado),
    );
  }, [cajas, texto, sede, estado]);

  const visibles = filtradas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const capacidad = cajas.reduce((a, c) => a + c.capacidad, 0);
  const ocupacion = cajas.reduce((a, c) => a + c.ocupacion, 0);
  const selladas = cajas.filter((c) => c.estado === "sellada").length;

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Archivo físico"
        descripcion="Inventario de cajas, estantes y niveles del depósito documental."
        migas={[{ etiqueta: "Archivo" }, { etiqueta: "Archivo físico" }]}
        acciones={<DialogoNuevaCaja />}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard etiqueta="Cajas registradas" valor={cajas.length} icono={Boxes} />
        <KpiCard etiqueta="Capacidad total" valor={capacidad} icono={Layers} />
        <KpiCard etiqueta="Expedientes ubicados" valor={ocupacion} icono={Archive} />
        <KpiCard
          etiqueta="Ocupación del depósito"
          valor={capacidad === 0 ? 0 : (ocupacion / capacidad) * 100}
          decimales={1}
          sufijo="%"
          icono={Archive}
          destacada
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={texto}
            onChange={(e) => {
              setTexto(e.target.value);
              setPagina(1);
            }}
            placeholder="Buscar por caja, depósito o estante"
            className="pl-9"
            aria-label="Buscar cajas"
          />
        </div>
        <Select
          value={sede}
          onValueChange={(v) => {
            setSede(v);
            setPagina(1);
          }}
        >
          <SelectTrigger className="sm:w-48" aria-label="Sede">
            <SelectValue />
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
        <Select
          value={estado}
          onValueChange={(v) => {
            setEstado(v);
            setPagina(1);
          }}
        >
          <SelectTrigger className="sm:w-44" aria-label="Estado de la caja">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos los estados</SelectItem>
            <SelectItem value="disponible">Disponible</SelectItem>
            <SelectItem value="llena">Llena</SelectItem>
            <SelectItem value="sellada">Sellada ({selladas})</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtradas.length === 0 ? (
        <EmptyState
          icono={Boxes}
          titulo="Sin cajas que coincidan"
          descripcion="Ajuste los criterios de búsqueda del inventario físico."
        />
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visibles.map((caja) => (
              <TarjetaCaja key={caja.id} caja={caja} />
            ))}
          </div>
          <Paginacion
            pagina={pagina}
            porPagina={POR_PAGINA}
            total={filtradas.length}
            onCambiar={setPagina}
          />
        </div>
      )}
    </div>
  );
}
