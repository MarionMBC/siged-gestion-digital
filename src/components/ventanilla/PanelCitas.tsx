import { useState } from "react";
import { CalendarCheck, Check, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { SEDES } from "@/data/catalogos";
import { useDatosStore } from "@/store/datosStore";

interface Cita {
  id: string;
  hora: string;
  afiliado: string;
  motivo: string;
  sede: string;
  estado: "pendiente" | "completado" | "denegado";
}

const HORAS = ["08:00", "08:40", "09:20", "10:00", "10:40", "11:20", "13:00", "13:40"];

const MOTIVOS = [
  "Jubilación por Edad",
  "Pensión por Sobrevivencia",
  "Préstamo Personal",
  "Actualización de Beneficiarios",
  "Devolución de Aportaciones",
  "Constancia de Afiliación",
  "Auxilio Fúnebre",
  "Reintegro al Sistema",
];

export function PanelCitas() {
  const afiliados = useDatosStore((s) => s.afiliados);
  const [citas, setCitas] = useState<Cita[]>(() =>
    HORAS.map((hora, indice) => {
      const afiliado = afiliados[indice * 7] ?? afiliados[indice] ?? afiliados[0];
      return {
        id: `CITA-${indice + 1}`,
        hora,
        afiliado: afiliado ? `${afiliado.nombres} ${afiliado.apellidos}` : "Afiliado",
        motivo: MOTIVOS[indice % MOTIVOS.length] ?? MOTIVOS[0]!,
        sede: SEDES[indice % SEDES.length] ?? SEDES[0],
        estado: "pendiente" as const,
      };
    }),
  );

  const marcar = (id: string, estado: Cita["estado"]) => {
    setCitas((actual) => actual.map((c) => (c.id === id ? { ...c, estado } : c)));
    toast.success(estado === "completado" ? "Cita atendida" : "Cita marcada como ausente");
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <CalendarCheck className="size-4 text-muted-foreground" aria-hidden="true" />
        <p className="text-sm text-muted-foreground">
          Agenda del día · <span className="num">{citas.length}</span> citas programadas
        </p>
      </div>
      <ul className="divide-y divide-border rounded-xl border border-border">
        {citas.map((cita) => (
          <li key={cita.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
            <span className="num w-14 text-sm font-semibold text-foreground">{cita.hora}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">{cita.afiliado}</p>
              <p className="truncate text-xs text-muted-foreground">
                {cita.motivo} · {cita.sede}
              </p>
            </div>
            {cita.estado === "pendiente" ? (
              <div className="flex gap-1">
                <Button size="sm" variant="exito" onClick={() => marcar(cita.id, "completado")}>
                  <Check className="size-4" aria-hidden="true" />
                  Atendida
                </Button>
                <Button size="sm" variant="ghost" onClick={() => marcar(cita.id, "denegado")}>
                  <X className="size-4" aria-hidden="true" />
                  Ausente
                </Button>
              </div>
            ) : cita.estado === "completado" ? (
              <StatusBadge estado="completado" />
            ) : (
              <Badge variant="peligro">Ausente</Badge>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
