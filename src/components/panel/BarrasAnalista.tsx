import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { productividadPorAnalista } from "@/data/series";
import { formatearNumero } from "@/lib/formato";
import { TarjetaGrafica } from "./TarjetaGrafica";

export function BarrasAnalista() {
  const datos = productividadPorAnalista()
    .sort((a, b) => b.resueltos - a.resueltos)
    .slice(0, 8);

  return (
    <TarjetaGrafica titulo="Productividad por analista" descripcion="Trámites resueltos en el mes">
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={datos} margin={{ top: 4, right: 8, bottom: 24, left: -16 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis
              dataKey="analista"
              interval={0}
              angle={-30}
              textAnchor="end"
              height={56}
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
              cursor={{ fill: "hsl(var(--muted))" }}
              contentStyle={{
                background: "hsl(var(--popover))",
                border: "1px solid hsl(var(--border))",
                borderRadius: 10,
                fontSize: 12,
                color: "hsl(var(--popover-foreground))",
              }}
              formatter={(valor: number) => [formatearNumero(valor), "Resueltos"]}
            />
            <Bar dataKey="resueltos" fill="hsl(var(--info))" radius={[6, 6, 0, 0]} barSize={22} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </TarjetaGrafica>
  );
}
