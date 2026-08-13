import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Layers, ScanLine, Search, Timer } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { KpiCard } from "@/components/comunes/KpiCard";
import { EmptyState } from "@/components/comunes/EmptyState";
import { TarjetaLote } from "@/components/digitalizacion/TarjetaLote";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDatosStore } from "@/store/datosStore";
import { SEDES } from "@/data/catalogos";

export const Route = createFileRoute("/_panel/digitalizacion/")({
  head: () => ({
    meta: [
      { title: "Digitalización · SIGED INJUPEM" },
      { name: "description", content: "Lotes de escaneo, indexación y control de avance." },
      { property: "og:title", content: "Digitalización · SIGED INJUPEM" },
      { property: "og:description", content: "Lotes de escaneo, indexación y control de avance." },
    ],
  }),
  component: Pagina,
});

function Pagina() {
  const lotes = useDatosStore((s) => s.lotes);
  const [texto, setTexto] = useState("");
  const [estado, setEstado] = useState("todos");
  const [sede, setSede] = useState("todas");

  const filtrados = useMemo(
    () =>
      lotes.filter((l) => {
        const q = texto.trim().toLowerCase();
        const coincide =
          !q ||
          l.id.toLowerCase().includes(q) ||
          l.cajaId.toLowerCase().includes(q) ||
          l.departamento.toLowerCase().includes(q) ||
          l.municipio.toLowerCase().includes(q);
        return (
          coincide &&
          (estado === "todos" || l.estado === estado) &&
          (sede === "todas" || l.sede === sede)
        );
      }),
    [lotes, texto, estado, sede],
  );

  const requeridas = lotes.reduce((a, l) => a + l.fichasRequeridas, 0);
  const digitalizadas = lotes.reduce((a, l) => a + l.fichasDigitalizadas, 0);
  const enProceso = lotes.filter((l) => l.estado === "en_proceso" || l.estado === "abierto").length;
  const avance = requeridas === 0 ? 0 : (digitalizadas / requeridas) * 100;

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Digitalización"
        descripcion="Lotes de escaneo, indexación y control de avance por estación documental."
        migas={[{ etiqueta: "Expedientes" }, { etiqueta: "Digitalización" }]}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard etiqueta="Lotes registrados" valor={lotes.length} icono={Layers} />
        <KpiCard etiqueta="Lotes en proceso" valor={enProceso} icono={ScanLine} />
        <KpiCard etiqueta="Fichas digitalizadas" valor={digitalizadas} icono={ScanLine} />
        <KpiCard etiqueta="Avance global" valor={avance} decimales={1} sufijo="%" icono={Timer} destacada />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Buscar por lote, caja, departamento o municipio"
            className="pl-9"
            aria-label="Buscar lotes"
          />
        </div>
        <Select value={estado} onValueChange={setEstado}>
          <SelectTrigger className="sm:w-48" aria-label="Estado del lote">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos los estados</SelectItem>
            <SelectItem value="abierto">Abierto</SelectItem>
            <SelectItem value="en_proceso">En proceso</SelectItem>
            <SelectItem value="en_calidad">En calidad</SelectItem>
            <SelectItem value="cerrado">Cerrado</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sede} onValueChange={setSede}>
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
      </div>

      {filtrados.length === 0 ? (
        <EmptyState
          icono={ScanLine}
          titulo="Sin lotes que coincidan"
          descripcion="Ajuste los filtros de búsqueda para ver otros lotes de digitalización."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtrados.map((lote) => (
            <TarjetaLote key={lote.id} lote={lote} />
          ))}
        </div>
      )}
    </div>
  );
}
