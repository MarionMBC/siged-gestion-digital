import { useState, type ReactNode } from "react";
import { ArrowUpDown, Inbox } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Paginacion } from "@/components/comunes/Paginacion";
import { cn } from "@/lib/utils";

export interface ColumnaTabla<T> {
  clave: string;
  titulo: string;
  /** Contenido de la celda. */
  celda: (fila: T) => ReactNode;
  /** Valor por el que se ordena; si falta, la columna no es ordenable. */
  orden?: (fila: T) => string | number;
  alineacion?: "izquierda" | "derecha";
  className?: string;
  /** Oculta la columna en pantallas pequeñas. */
  compacta?: boolean;
}

interface TablaDatosProps<T> {
  filas: T[];
  columnas: Array<ColumnaTabla<T>>;
  claveFila: (fila: T) => string;
  onFila?: (fila: T) => void;
  porPagina?: number;
  vacio?: { titulo: string; descripcion: string };
  ordenInicial?: { clave: string; ascendente: boolean };
}

/**
 * Tabla única del sistema: ordenación, paginación y estado vacío en un solo
 * sitio. Antes cada módulo repetía su propia variante y ninguna se comportaba
 * igual que las demás.
 */
export function TablaDatos<T>({
  filas,
  columnas,
  claveFila,
  onFila,
  porPagina = 12,
  vacio,
  ordenInicial,
}: TablaDatosProps<T>) {
  const [pagina, setPagina] = useState(1);
  const [orden, setOrden] = useState(ordenInicial ?? { clave: "", ascendente: true });

  const columnaOrden = columnas.find((c) => c.clave === orden.clave);
  const ordenadas = columnaOrden?.orden
    ? [...filas].sort((a, b) => {
        const va = columnaOrden.orden!(a);
        const vb = columnaOrden.orden!(b);
        const comparacion =
          typeof va === "number" && typeof vb === "number"
            ? va - vb
            : String(va).localeCompare(String(vb), "es");
        return orden.ascendente ? comparacion : -comparacion;
      })
    : filas;

  const totalPaginas = Math.max(1, Math.ceil(ordenadas.length / porPagina));
  const paginaSegura = Math.min(pagina, totalPaginas);
  const visibles = ordenadas.slice((paginaSegura - 1) * porPagina, paginaSegura * porPagina);

  if (filas.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border py-14 text-center">
        <Inbox className="size-7 text-muted-foreground" aria-hidden="true" />
        <p className="font-display text-sm font-semibold text-foreground">
          {vacio?.titulo ?? "Sin resultados"}
        </p>
        <p className="max-w-sm text-xs text-muted-foreground">
          {vacio?.descripcion ?? "No hay registros que coincidan con los criterios aplicados."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              {columnas.map((columna) => (
                <TableHead
                  key={columna.clave}
                  className={cn(
                    columna.alineacion === "derecha" && "text-right",
                    columna.compacta && "hidden md:table-cell",
                    columna.className,
                  )}
                >
                  {columna.orden ? (
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 hover:text-foreground"
                      onClick={() =>
                        setOrden((previo) => ({
                          clave: columna.clave,
                          ascendente: previo.clave === columna.clave ? !previo.ascendente : true,
                        }))
                      }
                    >
                      {columna.titulo}
                      <ArrowUpDown className="size-3" aria-hidden="true" />
                    </button>
                  ) : (
                    columna.titulo
                  )}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibles.map((fila) => (
              <TableRow
                key={claveFila(fila)}
                onClick={onFila ? () => onFila(fila) : undefined}
                className={cn(onFila && "cursor-pointer")}
              >
                {columnas.map((columna) => (
                  <TableCell
                    key={columna.clave}
                    className={cn(
                      columna.alineacion === "derecha" && "text-right",
                      columna.compacta && "hidden md:table-cell",
                    )}
                  >
                    {columna.celda(fila)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {ordenadas.length > porPagina && (
        <Paginacion
          pagina={paginaSegura}
          porPagina={porPagina}
          total={ordenadas.length}
          onCambiar={setPagina}
        />
      )}
    </div>
  );
}
