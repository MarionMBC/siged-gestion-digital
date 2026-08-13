import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useDatosStore } from "@/store/datosStore";
import { estadosExpediente } from "@/lib/estados";
import { formatearNumero } from "@/lib/formato";
import { TarjetaGrafica } from "./TarjetaGrafica";

const COLORES: Record<string, string> = {
  digitalizado: "hsl(var(--info))",
  en_calidad: "hsl(var(--warning))",
  observado: "hsl(var(--destructive))",
  aprobado: "hsl(var(--success))",
  archivado: "hsl(var(--muted-foreground))",
  prestado: "hsl(var(--accent))",
};

export function DonaExpedientes() {
  const expedientes = useDatosStore((s) => s.expedientes);
  const conteo = new Map<string, number>();
  for (const expediente of expedientes) {
    conteo.set(expediente.estado, (conteo.get(expediente.estado) ?? 0) + 1);
  }
  const datos = [...conteo.entries()].map(([estado, cantidad]) => ({
    estado,
    etiqueta: estadosExpediente[estado]?.etiqueta ?? estado,
    cantidad,
  }));
  const total = expedientes.length;

  return (
    <TarjetaGrafica titulo="Expedientes por estado" descripcion={`${total} expedientes en el acervo`}>
      <div className="relative h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={datos}
              dataKey="cantidad"
              nameKey="etiqueta"
              innerRadius="62%"
              outerRadius="92%"
              paddingAngle={2}
              stroke="hsl(var(--card))"
              strokeWidth={2}
            >
              {datos.map((d) => (
                <Cell key={d.estado} fill={COLORES[d.estado] ?? "hsl(var(--primary))"} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: "hsl(var(--popover))",
                border: "1px solid hsl(var(--border))",
                borderRadius: 10,
                fontSize: 12,
                color: "hsl(var(--popover-foreground))",
              }}
              formatter={(valor: number) => [formatearNumero(valor), "Expedientes"]}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="num font-display text-2xl font-bold text-foreground">
            {formatearNumero(total)}
          </span>
          <span className="text-xs text-muted-foreground">Total</span>
        </div>
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2">
        {datos.map((d) => (
          <li key={d.estado} className="flex items-center gap-2 text-xs">
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ background: COLORES[d.estado] ?? "hsl(var(--primary))" }}
              aria-hidden="true"
            />
            <span className="truncate text-muted-foreground">{d.etiqueta}</span>
            <span className="num ml-auto font-medium text-foreground">{d.cantidad}</span>
          </li>
        ))}
      </ul>
    </TarjetaGrafica>
  );
}
