import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Search, ShieldAlert, Truck } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { KpiCard } from "@/components/comunes/KpiCard";
import { EmptyState } from "@/components/comunes/EmptyState";
import { Paginacion } from "@/components/comunes/Paginacion";
import { TablaPrestamos } from "@/components/archivo/TablaPrestamos";
import { DialogoNuevoPrestamo } from "@/components/archivo/DialogoNuevoPrestamo";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDatosStore } from "@/store/datosStore";

export const Route = createFileRoute("/_panel/archivo/prestamos")({
  head: () => ({
    meta: [
      { title: "Préstamos · SIGED INJUPEM" },
      { name: "description", content: "Salidas y devoluciones de expedientes físicos." },
      { property: "og:title", content: "Préstamos · SIGED INJUPEM" },
      { property: "og:description", content: "Salidas y devoluciones de expedientes físicos." },
    ],
  }),
  component: Pagina,
});

const POR_PAGINA = 10;

function Pagina() {
  const prestamos = useDatosStore((s) => s.prestamos);
  const [texto, setTexto] = useState("");
  const [estado, setEstado] = useState("todos");
  const [pagina, setPagina] = useState(1);

  const filtrados = useMemo(() => {
    const q = texto.trim().toLowerCase();
    return prestamos.filter(
      (p) =>
        (!q ||
          p.id.toLowerCase().includes(q) ||
          p.expedienteId.toLowerCase().includes(q) ||
          p.afiliadoNombre.toLowerCase().includes(q) ||
          p.solicitante.toLowerCase().includes(q)) &&
        (estado === "todos" || p.estado === estado),
    );
  }, [prestamos, texto, estado]);

  const visibles = filtrados.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const vigentes = prestamos.filter((p) => p.estado === "vigente").length;
  const vencidos = prestamos.filter((p) => p.estado === "vencido").length;
  const devueltos = prestamos.filter((p) => p.estado === "devuelto").length;

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Préstamos de expedientes"
        descripcion="Control de salidas, compromisos de devolución y reintegro al archivo físico."
        migas={[{ etiqueta: "Archivo" }, { etiqueta: "Préstamos" }]}
        acciones={<DialogoNuevoPrestamo />}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard etiqueta="Préstamos registrados" valor={prestamos.length} icono={Truck} />
        <KpiCard etiqueta="Vigentes" valor={vigentes} icono={Truck} />
        <KpiCard
          etiqueta="Vencidos"
          valor={vencidos}
          icono={ShieldAlert}
          variacion={-vencidos}
          textoVariacion={`${vencidos} fuera de plazo`}
          variacionPositivaEsBuena
        />
        <KpiCard etiqueta="Devueltos" valor={devueltos} icono={CheckCircle2} destacada />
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
            placeholder="Buscar por préstamo, expediente, afiliado o solicitante"
            className="pl-9"
            aria-label="Buscar préstamos"
          />
        </div>
        <Select
          value={estado}
          onValueChange={(v) => {
            setEstado(v);
            setPagina(1);
          }}
        >
          <SelectTrigger className="sm:w-48" aria-label="Estado del préstamo">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos los estados</SelectItem>
            <SelectItem value="vigente">Vigente</SelectItem>
            <SelectItem value="vencido">Vencido</SelectItem>
            <SelectItem value="devuelto">Devuelto</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtrados.length === 0 ? (
        <EmptyState
          icono={Truck}
          titulo="Sin préstamos registrados"
          descripcion="No hay salidas de expedientes que coincidan con los filtros."
        />
      ) : (
        <div className="space-y-4">
          <TablaPrestamos prestamos={visibles} />
          <Paginacion
            pagina={pagina}
            porPagina={POR_PAGINA}
            total={filtrados.length}
            onCambiar={setPagina}
          />
        </div>
      )}
    </div>
  );
}
