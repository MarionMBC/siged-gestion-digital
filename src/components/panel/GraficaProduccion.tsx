import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { serieProduccion } from "@/data/series";
import { formatearNumero } from "@/lib/formato";
import { TarjetaGrafica } from "./TarjetaGrafica";

const SERIES = [
  { clave: "digitalizados", nombre: "Digitalizados", color: "hsl(var(--primary))" },
  { clave: "validados", nombre: "Validados", color: "hsl(var(--info))" },
  { clave: "archivados", nombre: "Archivados", color: "hsl(var(--success))" },
] as const;

export function GraficaProduccion() {
  const datos = serieProduccion(12);

  return (
    <TarjetaGrafica
      titulo="Producción documental"
      descripcion="Últimos 12 meses · folios procesados por etapa"
      className="xl:col-span-2"
    >
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={datos} margin={{ top: 4, right: 8, bottom: 0, left: -12 }}>
            <defs>
              {SERIES.map((s) => (
                <linearGradient key={s.clave} id={`grad-${s.clave}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={s.color} stopOpacity={0.45} />
                  <stop offset="100%" stopColor={s.color} stopOpacity={0.04} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis
              dataKey="mes"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={54}
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              tickFormatter={(v: number) => formatearNumero(v)}
            />
            <Tooltip
              cursor={{ stroke: "hsl(var(--border))" }}
              contentStyle={{
                background: "hsl(var(--popover))",
                border: "1px solid hsl(var(--border))",
                borderRadius: 10,
                fontSize: 12,
                color: "hsl(var(--popover-foreground))",
              }}
              formatter={(valor: number, nombre: string) => [formatearNumero(valor), nombre]}
            />
            <Legend
              iconType="circle"
              wrapperStyle={{ fontSize: 12, color: "hsl(var(--muted-foreground))" }}
            />
            {SERIES.map((s) => (
              <Area
                key={s.clave}
                type="monotone"
                dataKey={s.clave}
                name={s.nombre}
                stackId="1"
                stroke={s.color}
                fill={`url(#grad-${s.clave})`}
                strokeWidth={2}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </TarjetaGrafica>
  );
}
