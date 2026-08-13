import type { Documento } from "@/types/dominio";
import { cn } from "@/lib/utils";
import { formatearNumero } from "@/lib/formato";

interface IndiceDocumentosProps {
  documentos: Documento[];
  seleccionado: string;
  onSeleccionar: (id: string) => void;
}

export function IndiceDocumentos({
  documentos,
  seleccionado,
  onSeleccionar,
}: IndiceDocumentosProps) {
  return (
    <nav
      aria-label="Índice de documentos"
      className="flex max-h-[620px] flex-col overflow-y-auto rounded-xl border border-border bg-card"
    >
      <p className="sticky top-0 border-b border-border bg-card px-3 py-2 text-xs uppercase tracking-wide text-muted-foreground">
        Índice · {formatearNumero(documentos.length)} documentos
      </p>
      <ul className="divide-y divide-border">
        {documentos.map((documento) => (
          <li key={documento.id}>
            <button
              type="button"
              onClick={() => onSeleccionar(documento.id)}
              className={cn(
                "w-full px-3 py-2.5 text-left transition-colors hover:bg-muted/60",
                documento.id === seleccionado && "bg-primary-soft",
              )}
              aria-current={documento.id === seleccionado}
            >
              <p
                className={cn(
                  "truncate text-sm",
                  documento.id === seleccionado
                    ? "font-medium text-primary"
                    : "text-foreground",
                )}
              >
                {documento.nombre}
              </p>
              <p className="num text-xs text-muted-foreground">
                {documento.tipoDocumental} · {documento.folios} folios
              </p>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
