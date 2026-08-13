import { useState } from "react";
import { BellRing, Ticket } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TIPOS_TRAMITE } from "@/data/catalogos";

interface Turno {
  codigo: string;
  motivo: string;
  estado: "en_espera" | "atendiendo" | "atendido";
  ventanilla?: string;
}

const INICIALES: Turno[] = [
  { codigo: "A-104", motivo: "Jubilación por Edad", estado: "atendiendo", ventanilla: "V-02" },
  { codigo: "A-105", motivo: "Constancia de Afiliación", estado: "en_espera" },
  { codigo: "B-032", motivo: "Préstamo Personal", estado: "en_espera" },
  { codigo: "A-106", motivo: "Actualización de Beneficiarios", estado: "en_espera" },
  { codigo: "C-011", motivo: "Auxilio Fúnebre", estado: "en_espera" },
];

export function PanelTurnos() {
  const [turnos, setTurnos] = useState<Turno[]>(INICIALES);
  const [contador, setContador] = useState(107);

  const enEspera = turnos.filter((t) => t.estado === "en_espera");
  const atendiendo = turnos.filter((t) => t.estado === "atendiendo");

  const generar = () => {
    const codigo = `A-${contador}`;
    const motivo = TIPOS_TRAMITE[contador % TIPOS_TRAMITE.length] ?? TIPOS_TRAMITE[0];
    setTurnos((actual) => [...actual, { codigo, motivo, estado: "en_espera" }]);
    setContador((c) => c + 1);
    toast.success("Turno generado", { description: `${codigo} · ${motivo}` });
  };

  const llamar = () => {
    const siguiente = enEspera[0];
    if (!siguiente) {
      toast.info("No hay turnos en espera");
      return;
    }
    setTurnos((actual) =>
      actual.map((t) =>
        t.estado === "atendiendo"
          ? { ...t, estado: "atendido" as const }
          : t.codigo === siguiente.codigo
            ? { ...t, estado: "atendiendo" as const, ventanilla: "V-02" }
            : t,
      ),
    );
    toast.success("Turno llamado", { description: `${siguiente.codigo} pase a ventanilla V-02` });
  };

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-primary/5 p-6 text-center">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Atendiendo ahora
        </p>
        <p className="num font-display text-5xl font-semibold text-primary">
          {atendiendo[0]?.codigo ?? "—"}
        </p>
        <p className="text-sm text-muted-foreground">
          {atendiendo[0] ? `${atendiendo[0].motivo} · ${atendiendo[0].ventanilla}` : "Sin atención"}
        </p>
        <div className="flex gap-2">
          <Button onClick={llamar} variant="institucional">
            <BellRing className="size-4" aria-hidden="true" />
            Llamar siguiente
          </Button>
          <Button onClick={generar} variant="outline">
            <Ticket className="size-4" aria-hidden="true" />
            Generar turno
          </Button>
        </div>
      </div>

      <div className="lg:col-span-2">
        <h3 className="mb-2 text-sm font-semibold text-foreground">
          Fila de espera <span className="num text-muted-foreground">({enEspera.length})</span>
        </h3>
        <ul className="divide-y divide-border rounded-xl border border-border">
          {enEspera.map((turno, indice) => (
            <li key={turno.codigo} className="flex items-center gap-3 px-4 py-3">
              <span className="num w-16 text-sm font-semibold text-foreground">{turno.codigo}</span>
              <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
                {turno.motivo}
              </span>
              <Badge variant={indice === 0 ? "acento" : "neutro"}>
                {indice === 0 ? "Siguiente" : `Posición ${indice + 1}`}
              </Badge>
            </li>
          ))}
          {enEspera.length === 0 && (
            <li className="px-4 py-8 text-center text-sm text-muted-foreground">
              No hay personas en espera
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
