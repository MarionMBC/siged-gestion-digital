import { volumenPorDepartamento } from "@/data/series";
import { formatearNumero } from "@/lib/formato";
import { TarjetaGrafica } from "./TarjetaGrafica";

export function MapaCalorDepartamentos() {
  const datos = volumenPorDepartamento().sort((a, b) => b.expedientes - a.expedientes);
  const maximo = Math.max(...datos.map((d) => d.expedientes), 1);

  return (
    <TarjetaGrafica
      titulo="Cobertura por departamento"
      descripcion="Expedientes digitalizados en los 18 departamentos"
    >
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {datos.map((d) => {
          const intensidad = d.expedientes / maximo;
          return (
            <li
              key={d.departamento}
              className="rounded-lg border border-border p-3 transition-colors"
              style={{ background: `hsl(var(--primary) / ${(0.08 + intensidad * 0.55).toFixed(2)})` }}
              title={`${d.departamento}: ${formatearNumero(d.expedientes)} expedientes`}
            >
              <p className="truncate text-xs font-medium text-foreground">{d.departamento}</p>
              <p className="num mt-1 font-display text-base font-semibold text-foreground">
                {formatearNumero(d.expedientes)}
              </p>
            </li>
          );
        })}
      </ul>
      <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
        <span>Menor</span>
        <span className="h-2 flex-1 rounded-full bg-linear-to-r from-primary/10 to-primary/70" />
        <span>Mayor</span>
      </div>
    </TarjetaGrafica>
  );
}
