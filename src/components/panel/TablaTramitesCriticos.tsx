import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { useDatosStore } from "@/store/datosStore";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { estadosTramite } from "@/lib/estados";
import { formatearFecha } from "@/lib/formato";
import { TarjetaGrafica } from "./TarjetaGrafica";
import { cn } from "@/lib/utils";

export function TablaTramitesCriticos() {
  const tramites = useDatosStore((s) => s.tramites);
  const criticos = [...tramites]
    .filter((t) => !["cerrado", "rechazado", "notificado"].includes(t.estado))
    .sort((a, b) => b.slaPorcentaje - a.slaPorcentaje)
    .slice(0, 8);

  return (
    <TarjetaGrafica
      titulo="Trámites críticos"
      descripcion="Mayor consumo del plazo institucional"
      className="xl:col-span-2"
      acciones={
        <Link
          to="/tramites"
          className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          Ver todos <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      }
    >
      <div className="-mx-1 overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th className="px-1 pb-2 font-medium">Trámite</th>
              <th className="px-1 pb-2 font-medium">Afiliado</th>
              <th className="px-1 pb-2 font-medium">Estado</th>
              <th className="px-1 pb-2 font-medium">Vence</th>
              <th className="px-1 pb-2 text-right font-medium">SLA</th>
            </tr>
          </thead>
          <tbody>
            {criticos.map((t) => (
              <tr key={t.id} className="border-b border-border/60 last:border-0">
                <td className="px-1 py-2.5">
                  <Link
                    to="/tramites/$id"
                    params={{ id: t.id }}
                    className="num font-medium text-foreground hover:text-primary"
                  >
                    {t.id}
                  </Link>
                  <p className="truncate text-xs text-muted-foreground">{t.tipo}</p>
                </td>
                <td className="max-w-[180px] truncate px-1 py-2.5 text-muted-foreground">
                  {t.afiliadoNombre}
                </td>
                <td className="px-1 py-2.5">
                  <StatusBadge estado={t.estado} catalogo={estadosTramite} />
                </td>
                <td className="num px-1 py-2.5 text-muted-foreground">
                  {formatearFecha(t.fechaLimite)}
                </td>
                <td className="px-1 py-2.5 text-right">
                  <span
                    className={cn(
                      "num font-semibold",
                      t.slaPorcentaje >= 90
                        ? "text-destructive"
                        : t.slaPorcentaje >= 70
                          ? "text-warning"
                          : "text-success",
                    )}
                  >
                    {Math.round(t.slaPorcentaje)}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </TarjetaGrafica>
  );
}
