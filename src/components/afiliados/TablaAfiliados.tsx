import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUp } from "lucide-react";
import type { Afiliado } from "@/types/dominio";
import { AvatarUser } from "@/components/comunes/AvatarUser";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { estadosAfiliado } from "@/lib/estados";
import { formatearIdentidad, formatearLempiras, formatearNumero } from "@/lib/formato";
import { cn } from "@/lib/utils";

export type CampoOrden = "nombre" | "anosServicio" | "totalAportado" | "completitudExpediente";

interface TablaAfiliadosProps {
  afiliados: Afiliado[];
  orden: CampoOrden;
  ascendente: boolean;
  onOrdenar: (campo: CampoOrden) => void;
}

const COLUMNAS: { campo: CampoOrden | null; etiqueta: string; alineado?: string }[] = [
  { campo: "nombre", etiqueta: "Afiliado" },
  { campo: null, etiqueta: "Institución" },
  { campo: null, etiqueta: "Estado" },
  { campo: "anosServicio", etiqueta: "Años", alineado: "text-right" },
  { campo: "totalAportado", etiqueta: "Total aportado", alineado: "text-right" },
  { campo: "completitudExpediente", etiqueta: "Expediente", alineado: "text-right" },
];

export function TablaAfiliados({ afiliados, orden, ascendente, onOrdenar }: TablaAfiliadosProps) {
  const Flecha = ascendente ? ArrowUp : ArrowDown;

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full min-w-[860px] text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
            {COLUMNAS.map((columna) => (
              <th key={columna.etiqueta} className={cn("px-4 py-2.5 font-medium", columna.alineado)}>
                {columna.campo ? (
                  <button
                    type="button"
                    onClick={() => onOrdenar(columna.campo as CampoOrden)}
                    className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
                  >
                    {columna.etiqueta}
                    {orden === columna.campo && <Flecha className="size-3" aria-hidden="true" />}
                  </button>
                ) : (
                  columna.etiqueta
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {afiliados.map((afiliado) => (
            <tr key={afiliado.id} className="border-b border-border/60 last:border-0 hover:bg-muted/40">
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <AvatarUser nombre={`${afiliado.nombres} ${afiliado.apellidos}`} tamano="sm" />
                  <div className="min-w-0">
                    <Link
                      to="/afiliados/$id"
                      params={{ id: afiliado.id }}
                      className="truncate font-medium text-foreground hover:text-primary"
                    >
                      {afiliado.nombres} {afiliado.apellidos}
                    </Link>
                    <p className="num text-xs text-muted-foreground">
                      {formatearIdentidad(afiliado.identidad)}
                    </p>
                  </div>
                </div>
              </td>
              <td className="max-w-[220px] px-4 py-3">
                <p className="truncate text-foreground">{afiliado.institucion}</p>
                <p className="truncate text-xs text-muted-foreground">{afiliado.departamento}</p>
              </td>
              <td className="px-4 py-3">
                <StatusBadge estado={afiliado.estado} catalogo={estadosAfiliado} />
              </td>
              <td className="num px-4 py-3 text-right text-foreground">{afiliado.anosServicio}</td>
              <td className="num px-4 py-3 text-right text-foreground">
                {formatearLempiras(afiliado.totalAportado, false)}
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-2">
                  <span className="h-1.5 w-20 overflow-hidden rounded-full bg-muted">
                    <span
                      className="block h-full rounded-full bg-primary"
                      style={{ width: `${afiliado.completitudExpediente}%` }}
                    />
                  </span>
                  <span className="num w-10 text-right text-xs text-muted-foreground">
                    {formatearNumero(afiliado.completitudExpediente)}%
                  </span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
