import { useMemo } from "react";
import { matrizActividad } from "@/data/auditoria";
import { cn } from "@/lib/utils";

const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export function MapaCalorActividad() {
  const matriz = useMemo(() => matrizActividad(), []);
  const maximo = Math.max(...matriz.flat(), 1);

  return (
    <div className="space-y-2">
      <div className="overflow-x-auto">
        <div className="min-w-[720px] space-y-1">
          <div className="flex gap-1 pl-10">
            {Array.from({ length: 24 }, (_, h) => (
              <span key={h} className="num w-6 text-center text-[10px] text-muted-foreground">
                {h % 3 === 0 ? h : ""}
              </span>
            ))}
          </div>
          {matriz.map((fila, dia) => (
            <div key={DIAS[dia]} className="flex items-center gap-1">
              <span className="w-9 text-right text-[11px] text-muted-foreground">{DIAS[dia]}</span>
              {fila.map((valor, hora) => {
                const intensidad = valor / maximo;
                return (
                  <span
                    key={hora}
                    title={`${DIAS[dia]} ${hora}:00 · ${valor} eventos`}
                    className={cn("h-6 w-6 rounded-sm border border-border/40")}
                    style={{
                      backgroundColor: `hsl(var(--primary) / ${(0.08 + intensidad * 0.85).toFixed(2)})`,
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-end gap-2 text-[11px] text-muted-foreground">
        <span>Menos</span>
        {[0.1, 0.3, 0.5, 0.7, 0.95].map((v) => (
          <span
            key={v}
            className="h-3 w-5 rounded-sm border border-border/40"
            style={{ backgroundColor: `hsl(var(--primary) / ${v})` }}
          />
        ))}
        <span>Más</span>
      </div>
    </div>
  );
}
