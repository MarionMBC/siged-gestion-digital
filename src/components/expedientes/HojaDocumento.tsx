import type { Documento } from "@/types/dominio";

/** Representación vectorial de una hoja digitalizada del expediente. */
export function HojaDocumento({ documento }: { documento: Documento }) {
  const lineas = Array.from({ length: 16 }, (_, i) => i);

  return (
    <svg
      viewBox="0 0 620 800"
      role="img"
      aria-label={`Vista previa del documento ${documento.nombre}`}
      className="h-full w-full"
    >
      <rect width="620" height="800" fill="hsl(var(--card))" />
      <rect x="0" y="0" width="620" height="800" fill="none" stroke="hsl(var(--border))" />
      <rect x="48" y="48" width="80" height="80" rx="8" fill="hsl(var(--primary) / 0.15)" />
      <text x="88" y="96" textAnchor="middle" fontSize="26" fill="hsl(var(--primary))">
        SG
      </text>
      <text x="150" y="76" fontSize="20" fill="hsl(var(--foreground))">
        INJUPEM · Expediente digital
      </text>
      <text x="150" y="104" fontSize="14" fill="hsl(var(--muted-foreground))">
        {documento.tipoDocumental}
      </text>
      <line x1="48" y1="150" x2="572" y2="150" stroke="hsl(var(--border))" />

      {lineas.map((i) => (
        <rect
          key={i}
          x="48"
          y={186 + i * 30}
          width={i % 4 === 3 ? 340 : 524}
          height="10"
          rx="5"
          fill="hsl(var(--muted-foreground) / 0.28)"
        />
      ))}

      <rect
        x="48"
        y="690"
        width="220"
        height="60"
        rx="6"
        fill="none"
        stroke="hsl(var(--border))"
        strokeDasharray="6 4"
      />
      <text x="158" y="726" textAnchor="middle" fontSize="13" fill="hsl(var(--muted-foreground))">
        Firma y sello
      </text>
      <text x="572" y="726" textAnchor="end" fontSize="13" fill="hsl(var(--muted-foreground))">
        Folio {documento.paginaInicio}
      </text>
    </svg>
  );
}
