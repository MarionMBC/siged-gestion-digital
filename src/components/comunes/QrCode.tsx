import { useMemo } from "react";
import { generarQr } from "@/lib/qr";
import { cn } from "@/lib/utils";

interface QrCodeProps {
  valor: string;
  tamano?: number;
  className?: string;
}

/**
 * Código QR real y escaneable (ISO/IEC 18004, nivel M). El valor debe ser la
 * URL interna de la ficha; el acceso sigue exigiendo sesión iniciada.
 */
export function QrCode({ valor, tamano = 120, className }: QrCodeProps) {
  const matriz = useMemo(() => {
    try {
      return generarQr(valor);
    } catch {
      return [] as boolean[][];
    }
  }, [valor]);

  if (matriz.length === 0) {
    return (
      <div
        style={{ width: tamano, height: tamano }}
        className={cn(
          "flex items-center justify-center rounded-md border border-dashed border-border p-2 text-center text-[10px] text-muted-foreground",
          className,
        )}
      >
        Contenido demasiado largo para un QR
      </div>
    );
  }

  const modulos = matriz.length;
  const margen = 4;
  const lado = modulos + margen * 2;

  return (
    <svg
      role="img"
      aria-label={`Código QR de ${valor}`}
      width={tamano}
      height={tamano}
      viewBox={`0 0 ${lado} ${lado}`}
      shapeRendering="crispEdges"
      className={cn("rounded-md bg-white", className)}
    >
      <rect width={lado} height={lado} fill="#ffffff" />
      {matriz.map((fila, f) =>
        fila.map((oscuro, c) =>
          oscuro ? (
            <rect
              key={`${f}-${c}`}
              x={c + margen}
              y={f + margen}
              width={1}
              height={1}
              fill="#000000"
            />
          ) : null,
        ),
      )}
    </svg>
  );
}
