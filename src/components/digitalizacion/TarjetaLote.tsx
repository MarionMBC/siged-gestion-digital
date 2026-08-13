import { Link } from "@tanstack/react-router";
import { Box, MapPin } from "lucide-react";
import type { Lote } from "@/types/dominio";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { estadosLote } from "@/lib/estados";
import { formatearFecha, formatearNumero } from "@/lib/formato";

export function TarjetaLote({ lote }: { lote: Lote }) {
  const avance = Math.round((lote.fichasDigitalizadas / lote.fichasRequeridas) * 100);
  const estacion = lote.pasos.find((p) => p.estado === "en_curso")?.estacion ?? "Finalizado";

  return (
    <Link
      to="/digitalizacion/$id"
      params={{ id: lote.id }}
      className="block rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/50"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="num text-sm font-semibold text-foreground">{lote.id}</p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="size-3" aria-hidden="true" />
            {lote.municipio}, {lote.departamento}
          </p>
        </div>
        <StatusBadge estado={lote.estado} catalogo={estadosLote} />
      </div>

      <div className="mt-4 space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Estación: {estacion}</span>
          <span className="num font-medium text-foreground">{avance}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${avance}%` }} />
        </div>
        <p className="num text-xs text-muted-foreground">
          {formatearNumero(lote.fichasDigitalizadas)} de {formatearNumero(lote.fichasRequeridas)} fichas
        </p>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Box className="size-3" aria-hidden="true" />
          {lote.cajaId}
        </span>
        <span className="num">{formatearFecha(lote.fechaCreacion)}</span>
      </div>
    </Link>
  );
}
