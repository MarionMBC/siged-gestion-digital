import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { resolverEstado, type DefinicionEstado } from "@/lib/estados";

interface StatusBadgeProps {
  estado: string;
  catalogo?: Record<string, DefinicionEstado>;
  sinIcono?: boolean;
  className?: string;
}

export function StatusBadge({ estado, catalogo, sinIcono, className }: StatusBadgeProps) {
  const definicion = resolverEstado(estado, catalogo);
  const Icono = definicion.icono;

  return (
    <Badge variant={definicion.tono} className={cn("gap-1.5 font-medium", className)}>
      {!sinIcono && <Icono className="size-3.5" aria-hidden="true" />}
      <span>{definicion.etiqueta}</span>
    </Badge>
  );
}
