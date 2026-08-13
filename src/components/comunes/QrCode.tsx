import { useMemo } from "react";
import { cn } from "@/lib/utils";

interface QrCodeProps {
  valor: string;
  tamano?: number;
  className?: string;
}

/** Código visual determinístico de demostración (no es un QR válido escaneable). */
export function QrCode({ valor, tamano = 120, className }: QrCodeProps) {
  const celdas = useMemo(() => {
    const modulos = 21;
    let semilla = 7;
    for (let i = 0; i < valor.length; i += 1) {
      semilla = (semilla * 31 + valor.charCodeAt(i)) % 2147483647;
    }
    const salida: boolean[] = [];
    for (let i = 0; i < modulos * modulos; i += 1) {
      semilla = (semilla * 1103515245 + 12345) % 2147483647;
      salida.push(semilla % 100 > 52);
    }
    return salida;
  }, [valor]);

  const modulos = 21;
  const esMarca = (fila: number, columna: number) => {
    const dentro = (f0: number, c0: number) =>
      fila >= f0 && fila < f0 + 7 && columna >= c0 && columna < c0 + 7;
    return dentro(0, 0) || dentro(0, modulos - 7) || dentro(modulos - 7, 0);
  };

  return (
    <svg
      role="img"
      aria-label={`Código de verificación ${valor}`}
      width={tamano}
      height={tamano}
      viewBox={`0 0 ${modulos} ${modulos}`}
      className={cn("rounded-md bg-card p-1 text-foreground", className)}
    >
      <rect width={modulos} height={modulos} className="fill-card" />
      {celdas.map((activo, indice) => {
        const fila = Math.floor(indice / modulos);
        const columna = indice % modulos;
        if (esMarca(fila, columna)) return null;
        if (!activo) return null;
        return (
          <rect
            key={indice}
            x={columna}
            y={fila}
            width={1}
            height={1}
            className="fill-foreground"
          />
        );
      })}
      {[
        [0, 0],
        [0, modulos - 7],
        [modulos - 7, 0],
      ].map(([f, c]) => (
        <g key={`${f}-${c}`}>
          <rect x={c} y={f} width={7} height={7} className="fill-foreground" />
          <rect x={(c ?? 0) + 1} y={(f ?? 0) + 1} width={5} height={5} className="fill-card" />
          <rect x={(c ?? 0) + 2} y={(f ?? 0) + 2} width={3} height={3} className="fill-foreground" />
        </g>
      ))}
    </svg>
  );
}
