import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { tiempoPorEtapa } from "@/data/series";
import { formatearDuracion } from "@/lib/formato";
import { TarjetaGrafica } from "./TarjetaGrafica";

export function LineaEtapas() {
  const datos = tiempoPorEtapa();

  return (
    <TarjetaGrafica
      titulo="Tiempo promedio por estación"
      descripcion="Horas efectivas de la hoja de ruta documental"
      className="xl:col-span-2"
    >
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={datos} margin={{ top: 4, right: 12, bottom: 24, left: -18 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis
              dataKey="estacion"
              interval={0}
              angle={-22}
              textAnchor="end"
              height={58}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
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
              formatter={(valor: number) => [formatearDuracion(valor), "Promedio"]}
            />
            <Line
              type="monotone"
              dataKey="horas"
              stroke="hsl(var(--accent))"
              strokeWidth={2.5}
              dot={{ r: 3, fill: "hsl(var(--accent))", strokeWidth: 0 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </TarjetaGrafica>
  );
}
