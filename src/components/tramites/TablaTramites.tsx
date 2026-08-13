import { Link } from "@tanstack/react-router";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { estadosPrioridad, estadosTramite } from "@/lib/estados";
import { formatearFecha, formatearLempiras } from "@/lib/formato";
import type { Tramite } from "@/types/dominio";
import { IndicadorSla } from "./IndicadorSla";

export function TablaTramites({ tramites }: { tramites: Tramite[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Número</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Afiliado</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead>Prioridad</TableHead>
            <TableHead>Responsable</TableHead>
            <TableHead className="text-right">Monto</TableHead>
            <TableHead>Vence</TableHead>
            <TableHead className="w-36">Plazo</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tramites.map((tramite) => (
            <TableRow key={tramite.id}>
              <TableCell>
                <Link
                  to="/tramites/$id"
                  params={{ id: tramite.id }}
                  className="num text-sm font-medium text-primary hover:underline"
                >
                  {tramite.id}
                </Link>
              </TableCell>
              <TableCell className="max-w-56 truncate text-sm">{tramite.tipo}</TableCell>
              <TableCell className="max-w-52">
                <p className="truncate text-sm text-foreground">{tramite.afiliadoNombre}</p>
                <p className="num truncate text-xs text-muted-foreground">
                  {tramite.afiliadoIdentidad}
                </p>
              </TableCell>
              <TableCell>
                <StatusBadge estado={tramite.estado} catalogo={estadosTramite} />
              </TableCell>
              <TableCell>
                <StatusBadge estado={tramite.prioridad} catalogo={estadosPrioridad} />
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">{tramite.responsable}</TableCell>
              <TableCell className="num text-right text-sm">
                {tramite.montoEstimado === undefined
                  ? "—"
                  : formatearLempiras(tramite.montoEstimado)}
              </TableCell>
              <TableCell className="num text-sm text-muted-foreground">
                {formatearFecha(tramite.fechaLimite)}
              </TableCell>
              <TableCell>
                <IndicadorSla porcentaje={tramite.slaPorcentaje} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
