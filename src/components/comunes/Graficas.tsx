import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const PALETA = [
  "hsl(var(--primary))",
  "hsl(var(--accent))",
  "hsl(var(--success))",
  "hsl(var(--warning))",
  "hsl(var(--info))",
  "hsl(var(--destructive))",
  "hsl(var(--muted-foreground))",
];

const ejes = {
  stroke: "hsl(var(--muted-foreground))",
  fontSize: 11,
  tickLine: false,
  axisLine: false,
};

const estiloTooltip = {
  contentStyle: {
    background: "hsl(var(--card))",
    border: "1px solid hsl(var(--border))",
    borderRadius: "0.5rem",
    fontSize: "12px",
  },
  labelStyle: { color: "hsl(var(--foreground))", fontWeight: 600 },
};

export function GraficaArea({
  datos,
  claveX,
  series,
  altura = 260,
}: {
  datos: object[];
  claveX: string;
  series: Array<{ clave: string; nombre: string }>;
  altura?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={altura}>
      <AreaChart data={datos} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
        <XAxis dataKey={claveX} {...ejes} />
        <YAxis {...ejes} />
        <Tooltip {...estiloTooltip} />
        <Legend wrapperStyle={{ fontSize: 11 }} />
        {series.map((serie, i) => (
          <Area
            key={serie.clave}
            type="monotone"
            dataKey={serie.clave}
            name={serie.nombre}
            stroke={PALETA[i % PALETA.length]}
            fill={PALETA[i % PALETA.length]}
            fillOpacity={0.16}
            strokeWidth={2}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function GraficaBarras({
  datos,
  claveX,
  claveY,
  nombre,
  altura = 260,
  horizontal,
}: {
  datos: object[];
  claveX: string;
  claveY: string;
  nombre: string;
  altura?: number;
  horizontal?: boolean;
}) {
  return (
    <ResponsiveContainer width="100%" height={altura}>
      <BarChart
        data={datos}
        layout={horizontal ? "vertical" : "horizontal"}
        margin={{ top: 8, right: 12, bottom: 0, left: horizontal ? 8 : -18 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={!horizontal} />
        {/* Los ejes NO pueden ir dentro de un fragmento: recharts inspecta sus
            hijos directos para descubrirlos y, envueltos, los ignora — el eje
            de categorías se pierde y todas las barras caen en la posición 0. */}
        {horizontal && <XAxis type="number" {...ejes} />}
        {horizontal && <YAxis type="category" dataKey={claveX} width={160} {...ejes} />}
        {!horizontal && (
          <XAxis dataKey={claveX} {...ejes} interval={0} angle={-20} textAnchor="end" height={60} />
        )}
        {!horizontal && <YAxis {...ejes} />}
        <Tooltip {...estiloTooltip} />
        <Bar
          dataKey={claveY}
          name={nombre}
          radius={horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]}
          fill={PALETA[0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function GraficaDona({
  datos,
  claveNombre,
  claveValor,
  altura = 260,
}: {
  datos: object[];
  claveNombre: string;
  claveValor: string;
  altura?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={altura}>
      <PieChart>
        <Pie
          data={datos}
          dataKey={claveValor}
          nameKey={claveNombre}
          innerRadius="55%"
          outerRadius="82%"
          paddingAngle={2}
        >
          {datos.map((_, i) => (
            <Cell key={i} fill={PALETA[i % PALETA.length]} />
          ))}
        </Pie>
        <Tooltip {...estiloTooltip} />
        <Legend wrapperStyle={{ fontSize: 11 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}
