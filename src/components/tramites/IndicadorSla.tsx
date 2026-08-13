import { cn } from "@/lib/utils";

interface IndicadorSlaProps {
  porcentaje: number;
  compacto?: boolean;
  className?: string;
}

export function tonoSla(porcentaje: number): "exito" | "advertencia" | "peligro" {
  if (porcentaje >= 100) return "peligro";
  if (porcentaje >= 70) return "advertencia";
  return "exito";
}

const BARRA: Record<string, string> = {
  exito: "bg-success",
  advertencia: "bg-warning",
  peligro: "bg-destructive",
};

const TEXTO: Record<string, string> = {
  exito: "text-success",
  advertencia: "text-warning",
  peligro: "text-destructive",
};

export function IndicadorSla({ porcentaje, compacto, className }: IndicadorSlaProps) {
  const tono = tonoSla(porcentaje);
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="h-1.5 w-full min-w-14 overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full transition-all", BARRA[tono])}
          style={{ width: `${Math.min(porcentaje, 100)}%` }}
        />
      </div>
      {!compacto && (
        <span className={cn("num text-xs font-medium tabular-nums", TEXTO[tono])}>
          {porcentaje}%
        </span>
      )}
    </div>
  );
}
