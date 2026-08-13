import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { useContador } from "@/hooks/useContador";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  etiqueta: string;
  valor: number;
  icono: LucideIcon;
  sufijo?: string;
  decimales?: number;
  variacion?: number;
  textoVariacion?: string;
  variacionPositivaEsBuena?: boolean;
  serie?: number[];
  destacada?: boolean;
}

export function KpiCard({
  etiqueta,
  valor,
  icono: Icono,
  sufijo = "",
  decimales = 0,
  variacion,
  textoVariacion,
  variacionPositivaEsBuena = true,
  serie,
  destacada,
}: KpiCardProps) {
  const animado = useContador(valor);
  const sube = (variacion ?? 0) >= 0;
  const buena = sube === variacionPositivaEsBuena;
  const FlechaVariacion = sube ? ArrowUpRight : ArrowDownRight;
  const datos = (serie ?? []).map((v, i) => ({ i, v }));

  return (
    <article
      className={cn(
        "relative overflow-hidden rounded-xl border border-border p-5 shadow-institucional-sm",
        destacada
          ? "gradiente-institucional text-primary-foreground"
          : "bg-card text-card-foreground",
      )}
    >
      {datos.length > 0 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 opacity-40">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={datos} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
              <Area
                type="monotone"
                dataKey="v"
                stroke={destacada ? "currentColor" : "hsl(var(--primary))"}
                fill={destacada ? "currentColor" : "hsl(var(--primary))"}
                fillOpacity={0.18}
                strokeWidth={1.5}
                isAnimationActive
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className={cn(
              "truncate text-xs font-medium uppercase tracking-wide",
              destacada ? "text-primary-foreground/75" : "text-muted-foreground",
            )}
          >
            {etiqueta}
          </p>
          <p className="num mt-2 font-display text-3xl font-bold leading-none">
            {animado.toLocaleString("en-US", {
              minimumFractionDigits: decimales,
              maximumFractionDigits: decimales,
            })}
            {sufijo}
          </p>
        </div>
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-lg",
            destacada ? "bg-primary-foreground/15" : "bg-primary-soft text-primary",
          )}
        >
          <Icono className="size-5" aria-hidden="true" />
        </span>
      </div>

      {variacion !== undefined && (
        <p className="relative mt-3 flex items-center gap-1 text-xs font-medium">
          <FlechaVariacion
            className={cn(
              "size-3.5",
              destacada
                ? "text-primary-foreground"
                : buena
                  ? "text-success"
                  : "text-destructive",
            )}
            aria-hidden="true"
          />
          <span
            className={cn(
              "num",
              destacada ? "text-primary-foreground" : buena ? "text-success" : "text-destructive",
            )}
          >
            {textoVariacion ?? `${sube ? "+" : ""}${variacion.toFixed(1)}%`}
          </span>
          <span className={destacada ? "text-primary-foreground/70" : "text-muted-foreground"}>
            vs. mes anterior
          </span>
        </p>
      )}
    </article>
  );
}
