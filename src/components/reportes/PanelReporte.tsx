import { toast } from "sonner";
import { Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatearNumero } from "@/lib/formato";

export interface FilaReporte {
  clave: string;
  descripcion?: string;
  valor: number;
  porcentaje: number;
}

interface Props {
  titulo: string;
  descripcion: string;
  columnaClave: string;
  columnaValor: string;
  filas: FilaReporte[];
}

export function PanelReporte({ titulo, descripcion, columnaClave, columnaValor, filas }: Props) {
  const total = filas.reduce((acc, f) => acc + f.valor, 0);

  const exportar = () => {
    const csv = [
      `${columnaClave},${columnaValor},Porcentaje`,
      ...filas.map((f) => `"${f.clave}",${f.valor},${f.porcentaje.toFixed(1)}%`),
    ].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = `${titulo.toLowerCase().replace(/\s+/g, "-")}.csv`;
    enlace.click();
    URL.revokeObjectURL(url);
    toast.success("Reporte exportado", { description: `${titulo} descargado en formato CSV.` });
  };

  return (
    <section className="rounded-xl border border-border bg-card p-5 shadow-institucional-sm">
      <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-base font-semibold text-card-foreground">{titulo}</h2>
          <p className="text-sm text-muted-foreground">{descripcion}</p>
        </div>
        <div className="flex gap-2 print:hidden">
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="size-4" aria-hidden="true" />
            Imprimir
          </Button>
          <Button variant="acento" size="sm" onClick={exportar}>
            <Download className="size-4" aria-hidden="true" />
            Exportar CSV
          </Button>
        </div>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th className="py-2 font-medium">{columnaClave}</th>
              <th className="py-2 text-right font-medium">{columnaValor}</th>
              <th className="w-2/5 py-2 pl-6 font-medium">Participación</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((f) => (
              <tr key={f.clave} className="border-b border-border/60 last:border-0">
                <td className="py-2.5">
                  <p className="text-foreground">{f.clave}</p>
                  {f.descripcion && (
                    <p className="text-xs text-muted-foreground">{f.descripcion}</p>
                  )}
                </td>
                <td className="num py-2.5 text-right font-medium text-foreground">
                  {formatearNumero(f.valor)}
                </td>
                <td className="py-2.5 pl-6">
                  <div className="flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${Math.min(100, f.porcentaje)}%` }}
                      />
                    </div>
                    <span className="num w-12 text-right text-xs text-muted-foreground">
                      {f.porcentaje.toFixed(1)}%
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-border">
              <td className="py-2.5 text-sm font-semibold text-foreground">Total</td>
              <td className="num py-2.5 text-right text-sm font-semibold text-foreground">
                {formatearNumero(total)}
              </td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
