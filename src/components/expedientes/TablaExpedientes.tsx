import { Link } from "@tanstack/react-router";
import type { Expediente } from "@/types/dominio";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { estadosExpediente } from "@/lib/estados";
import { formatearFecha, formatearNumero } from "@/lib/formato";

export function TablaExpedientes({ expedientes }: { expedientes: Expediente[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full min-w-[880px] text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <th className="px-4 py-2.5 font-medium">Expediente</th>
            <th className="px-4 py-2.5 font-medium">Afiliado</th>
            <th className="px-4 py-2.5 font-medium">Estado</th>
            <th className="px-4 py-2.5 font-medium">Ubicación física</th>
            <th className="px-4 py-2.5 text-right font-medium">Folios</th>
            <th className="px-4 py-2.5 text-right font-medium">Digitalizado</th>
          </tr>
        </thead>
        <tbody>
          {expedientes.map((e) => (
            <tr key={e.id} className="border-b border-border/60 last:border-0 hover:bg-muted/40">
              <td className="px-4 py-3">
                <Link
                  to="/expedientes/$id"
                  params={{ id: e.id }}
                  className="num font-medium text-foreground hover:text-primary"
                >
                  {e.id}
                </Link>
                <p className="num text-xs text-muted-foreground">
                  {formatearNumero(e.totalDocumentos)} documentos · {e.tamanoMB} MB
                </p>
              </td>
              <td className="max-w-[220px] truncate px-4 py-3 text-muted-foreground">
                {e.afiliadoNombre}
              </td>
              <td className="px-4 py-3">
                <StatusBadge estado={e.estado} catalogo={estadosExpediente} />
              </td>
              <td className="px-4 py-3 text-xs text-muted-foreground">
                {e.ubicacionFisica.sede} · {e.ubicacionFisica.deposito} ·{" "}
                <span className="num">{e.ubicacionFisica.caja}</span>
              </td>
              <td className="num px-4 py-3 text-right text-foreground">
                {formatearNumero(e.totalFolios)}
              </td>
              <td className="num px-4 py-3 text-right text-muted-foreground">
                {formatearFecha(e.fechaDigitalizacion)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
