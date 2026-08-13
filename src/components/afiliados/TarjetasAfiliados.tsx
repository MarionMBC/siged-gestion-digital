import { Link } from "@tanstack/react-router";
import { Briefcase, MapPin } from "lucide-react";
import type { Afiliado } from "@/types/dominio";
import { AvatarUser } from "@/components/comunes/AvatarUser";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { estadosAfiliado } from "@/lib/estados";
import { formatearIdentidad, formatearLempiras } from "@/lib/formato";

export function TarjetasAfiliados({ afiliados }: { afiliados: Afiliado[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {afiliados.map((afiliado) => (
        <li key={afiliado.id}>
          <Link
            to="/afiliados/$id"
            params={{ id: afiliado.id }}
            className="flex h-full flex-col gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
          >
            <div className="flex items-start gap-3">
              <AvatarUser nombre={`${afiliado.nombres} ${afiliado.apellidos}`} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-foreground">
                  {afiliado.nombres} {afiliado.apellidos}
                </p>
                <p className="num text-xs text-muted-foreground">
                  {formatearIdentidad(afiliado.identidad)}
                </p>
              </div>
              <StatusBadge estado={afiliado.estado} catalogo={estadosAfiliado} sinIcono />
            </div>
            <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
              <Briefcase className="size-3.5 shrink-0" aria-hidden="true" />
              {afiliado.cargo} · {afiliado.institucion}
            </p>
            <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
              <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
              {afiliado.municipio}, {afiliado.departamento}
            </p>
            <div className="mt-auto flex items-end justify-between border-t border-border pt-3">
              <div>
                <p className="text-xs text-muted-foreground">Total aportado</p>
                <p className="num font-display text-sm font-semibold text-foreground">
                  {formatearLempiras(afiliado.totalAportado, false)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Expediente</p>
                <p className="num font-display text-sm font-semibold text-foreground">
                  {afiliado.completitudExpediente}%
                </p>
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
