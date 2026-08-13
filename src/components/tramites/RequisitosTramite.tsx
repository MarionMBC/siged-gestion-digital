import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useDatosStore } from "@/store/datosStore";
import type { RequisitoTramite } from "@/types/dominio";

interface RequisitosTramiteProps {
  tramiteId: string;
  requisitos: RequisitoTramite[];
}

export function RequisitosTramite({ tramiteId, requisitos }: RequisitosTramiteProps) {
  const actualizarRequisito = useDatosStore((s) => s.actualizarRequisito);
  const entregados = requisitos.filter((r) => r.entregado).length;

  return (
    <div className="space-y-3">
      <p className="num text-sm text-muted-foreground">
        {entregados} de {requisitos.length} requisitos entregados
      </p>
      <ul className="divide-y divide-border rounded-lg border border-border">
        {requisitos.map((requisito) => (
          <li key={requisito.nombre} className="flex items-start gap-3 px-4 py-3">
            <Checkbox
              id={`${tramiteId}-${requisito.nombre}`}
              checked={requisito.entregado}
              onCheckedChange={(valor) => {
                actualizarRequisito(tramiteId, requisito.nombre, Boolean(valor));
                toast.success(
                  valor ? "Requisito marcado como entregado" : "Requisito marcado como pendiente",
                  { description: requisito.nombre },
                );
              }}
              className="mt-0.5"
            />
            <div className="min-w-0 flex-1">
              <Label
                htmlFor={`${tramiteId}-${requisito.nombre}`}
                className="text-sm font-medium text-foreground"
              >
                {requisito.nombre}
              </Label>
              {requisito.observacion && !requisito.entregado && (
                <p className="mt-0.5 text-xs text-muted-foreground">{requisito.observacion}</p>
              )}
            </div>
            <Badge variant={requisito.obligatorio ? "advertencia" : "neutro"}>
              {requisito.obligatorio ? "Obligatorio" : "Opcional"}
            </Badge>
          </li>
        ))}
      </ul>
    </div>
  );
}
