import type { ReactNode } from "react";

export interface Dato {
  etiqueta: string;
  valor: ReactNode;
}

export function ListaDatos({ datos, columnas = 2 }: { datos: Dato[]; columnas?: 1 | 2 | 3 }) {
  const clases =
    columnas === 1 ? "sm:grid-cols-1" : columnas === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2";
  return (
    <dl className={`grid grid-cols-1 gap-x-6 gap-y-4 ${clases}`}>
      {datos.map((dato) => (
        <div key={dato.etiqueta} className="min-w-0">
          <dt className="text-xs uppercase tracking-wide text-muted-foreground">{dato.etiqueta}</dt>
          <dd className="mt-1 text-sm font-medium text-foreground">{dato.valor}</dd>
        </div>
      ))}
    </dl>
  );
}
