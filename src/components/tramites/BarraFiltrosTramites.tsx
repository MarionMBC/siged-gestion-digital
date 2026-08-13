import { KanbanSquare, Search, Table2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TIPOS_TRAMITE } from "@/data/catalogos";
import { estadosTramite } from "@/lib/estados";
import { useFiltrosStore } from "@/store/filtrosStore";

export function BarraFiltrosTramites() {
  const filtros = useFiltrosStore((s) => s.tramites);
  const actualizar = useFiltrosStore((s) => s.actualizarTramites);
  const limpiar = useFiltrosStore((s) => s.limpiarTramites);

  const hayFiltros =
    filtros.busqueda !== "" ||
    filtros.estado !== "todos" ||
    filtros.tipo !== "todos" ||
    filtros.prioridad !== "todas";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative min-w-56 flex-1">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          value={filtros.busqueda}
          onChange={(evento) => actualizar({ busqueda: evento.target.value })}
          placeholder="Buscar por número, afiliado o identidad"
          className="pl-9"
          aria-label="Buscar trámites"
        />
      </div>

      <Select value={filtros.estado} onValueChange={(valor) => actualizar({ estado: valor })}>
        <SelectTrigger className="w-44" aria-label="Estado">
          <SelectValue placeholder="Estado" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="todos">Todos los estados</SelectItem>
          {Object.entries(estadosTramite).map(([clave, definicion]) => (
            <SelectItem key={clave} value={clave}>
              {definicion.etiqueta}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={filtros.tipo} onValueChange={(valor) => actualizar({ tipo: valor })}>
        <SelectTrigger className="w-56" aria-label="Tipo de trámite">
          <SelectValue placeholder="Tipo" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="todos">Todos los tipos</SelectItem>
          {TIPOS_TRAMITE.map((tipo) => (
            <SelectItem key={tipo} value={tipo}>
              {tipo}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={filtros.prioridad} onValueChange={(valor) => actualizar({ prioridad: valor })}>
        <SelectTrigger className="w-40" aria-label="Prioridad">
          <SelectValue placeholder="Prioridad" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="todas">Toda prioridad</SelectItem>
          <SelectItem value="urgente">Urgente</SelectItem>
          <SelectItem value="alta">Alta</SelectItem>
          <SelectItem value="normal">Normal</SelectItem>
          <SelectItem value="baja">Baja</SelectItem>
        </SelectContent>
      </Select>

      {hayFiltros && (
        <Button variant="ghost" size="sm" onClick={limpiar}>
          <X className="size-4" aria-hidden="true" />
          Limpiar
        </Button>
      )}

      <div className="ml-auto flex items-center gap-1 rounded-md border border-border p-0.5">
        <Button
          variant={filtros.vista === "kanban" ? "secondary" : "ghost"}
          size="sm"
          onClick={() => actualizar({ vista: "kanban" })}
          aria-label="Vista de tablero"
        >
          <KanbanSquare className="size-4" aria-hidden="true" />
          Tablero
        </Button>
        <Button
          variant={filtros.vista === "tabla" ? "secondary" : "ghost"}
          size="sm"
          onClick={() => actualizar({ vista: "tabla" })}
          aria-label="Vista de tabla"
        >
          <Table2 className="size-4" aria-hidden="true" />
          Tabla
        </Button>
      </div>
    </div>
  );
}
