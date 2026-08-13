import { LayoutGrid, Rows3, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DEPARTAMENTOS, INSTITUCIONES } from "@/data/catalogos";
import { estadosAfiliado } from "@/lib/estados";
import { useFiltrosStore } from "@/store/filtrosStore";

export function BarraFiltrosAfiliados() {
  const filtros = useFiltrosStore((s) => s.afiliados);
  const actualizar = useFiltrosStore((s) => s.actualizarAfiliados);
  const limpiar = useFiltrosStore((s) => s.limpiarAfiliados);

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3">
      <div className="relative min-w-[220px] flex-1">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          value={filtros.busqueda}
          onChange={(e) => actualizar({ busqueda: e.target.value })}
          placeholder="Buscar por nombre, identidad o código"
          className="pl-9"
          aria-label="Buscar afiliados"
        />
      </div>

      <Select value={filtros.estado} onValueChange={(v) => actualizar({ estado: v })}>
        <SelectTrigger className="w-[168px]" aria-label="Estado del afiliado">
          <SelectValue placeholder="Estado" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="todos">Todos los estados</SelectItem>
          {Object.entries(estadosAfiliado).map(([clave, def]) => (
            <SelectItem key={clave} value={clave}>
              {def.etiqueta}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={filtros.institucion} onValueChange={(v) => actualizar({ institucion: v })}>
        <SelectTrigger className="w-[208px]" aria-label="Institución">
          <SelectValue placeholder="Institución" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="todas">Todas las instituciones</SelectItem>
          {INSTITUCIONES.map((institucion) => (
            <SelectItem key={institucion} value={institucion}>
              {institucion}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={filtros.departamento} onValueChange={(v) => actualizar({ departamento: v })}>
        <SelectTrigger className="w-[180px]" aria-label="Departamento">
          <SelectValue placeholder="Departamento" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="todos">Todos los departamentos</SelectItem>
          {DEPARTAMENTOS.map((departamento) => (
            <SelectItem key={departamento} value={departamento}>
              {departamento}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button variant="ghost" size="sm" onClick={limpiar}>
        <X className="size-4" aria-hidden="true" />
        Limpiar
      </Button>

      <div className="ml-auto flex items-center gap-1 rounded-lg border border-border p-0.5">
        <Button
          variant={filtros.vista === "tabla" ? "secondary" : "ghost"}
          size="sm"
          onClick={() => actualizar({ vista: "tabla" })}
          aria-label="Vista de tabla"
        >
          <Rows3 className="size-4" aria-hidden="true" />
        </Button>
        <Button
          variant={filtros.vista === "tarjetas" ? "secondary" : "ghost"}
          size="sm"
          onClick={() => actualizar({ vista: "tarjetas" })}
          aria-label="Vista de tarjetas"
        >
          <LayoutGrid className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
