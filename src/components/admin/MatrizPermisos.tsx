import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MODULOS } from "@/data/catalogos";
import { ETIQUETAS_PERMISO, MATRIZ_PERMISOS, type NivelPermiso } from "@/data/permisos";

const TONO: Record<NivelPermiso, "exito" | "info" | "neutro" | "suave"> = {
  total: "exito",
  edicion: "info",
  lectura: "neutro",
  ninguno: "suave",
};

export function MatrizPermisos() {
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="sticky left-0 bg-card">Rol institucional</TableHead>
            {MODULOS.map((modulo) => (
              <TableHead key={modulo} className="whitespace-nowrap text-center text-xs">
                {modulo}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {MATRIZ_PERMISOS.map((fila) => (
            <TableRow key={fila.rol}>
              <TableCell className="sticky left-0 whitespace-nowrap bg-card text-sm font-medium text-foreground">
                {fila.rol}
              </TableCell>
              {fila.permisos.map((permiso) => (
                <TableCell key={permiso.modulo} className="text-center">
                  <Badge variant={TONO[permiso.nivel]} className="text-[0.65rem]">
                    {ETIQUETAS_PERMISO[permiso.nivel]}
                  </Badge>
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
