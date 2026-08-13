import { useState } from "react";
import { CheckCircle2, Send, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CAUSALES_RECHAZO } from "@/data/catalogos";
import { useDatosStore } from "@/store/datosStore";
import { useSesionStore } from "@/store/sesionStore";
import type { EstadoTramite } from "@/types/dominio";

interface PanelResolucionProps {
  tramiteId: string;
  estado: EstadoTramite;
}

export function PanelResolucion({ tramiteId, estado }: PanelResolucionProps) {
  const moverTramite = useDatosStore((s) => s.moverTramite);
  const usuario = useSesionStore((s) => s.nombre);
  const [causal, setCausal] = useState<string>(CAUSALES_RECHAZO[0]);
  const [dictamen, setDictamen] = useState("");

  const resolver = (nuevo: EstadoTramite) => {
    const comentario =
      nuevo === "rechazado"
        ? `Resolución denegada. Causal: ${causal}. ${dictamen}`.trim()
        : dictamen || "Resolución emitida conforme al dictamen técnico.";
    moverTramite(tramiteId, nuevo, usuario, comentario);
    toast.success(
      nuevo === "aprobado"
        ? "Trámite aprobado"
        : nuevo === "rechazado"
          ? "Trámite denegado"
          : "Afiliado notificado",
      { description: `${tramiteId} · ${comentario.slice(0, 80)}` },
    );
    setDictamen("");
  };

  const cerrado = estado === "cerrado";

  return (
    <div className="space-y-4 rounded-lg border border-border bg-card p-4">
      <div className="space-y-2">
        <Label htmlFor="dictamen">Dictamen técnico</Label>
        <Textarea
          id="dictamen"
          value={dictamen}
          onChange={(evento) => setDictamen(evento.target.value)}
          placeholder="Fundamento legal y conclusión del análisis"
          disabled={cerrado}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="causal">Causal de denegatoria</Label>
        <Select value={causal} onValueChange={setCausal} disabled={cerrado}>
          <SelectTrigger id="causal">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CAUSALES_RECHAZO.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant="exito" onClick={() => resolver("aprobado")} disabled={cerrado}>
          <CheckCircle2 className="size-4" aria-hidden="true" />
          Aprobar
        </Button>
        <Button variant="destructive" onClick={() => resolver("rechazado")} disabled={cerrado}>
          <XCircle className="size-4" aria-hidden="true" />
          Denegar
        </Button>
        <Button variant="outline" onClick={() => resolver("notificado")} disabled={cerrado}>
          <Send className="size-4" aria-hidden="true" />
          Notificar
        </Button>
        <Button variant="ghost" onClick={() => resolver("cerrado")} disabled={cerrado}>
          Cerrar expediente
        </Button>
      </div>
    </div>
  );
}
