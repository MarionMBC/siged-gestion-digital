import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { FileStack, Search } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { EmptyState } from "@/components/comunes/EmptyState";
import { ListaDatos } from "@/components/comunes/ListaDatos";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { HojaRuta } from "@/components/digitalizacion/HojaRuta";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { estadosExpediente, estadosGenericos } from "@/lib/estados";
import { formatearFecha, formatearFechaHora, formatearNumero } from "@/lib/formato";
import { useDatosStore } from "@/store/datosStore";
import { useMontado } from "@/hooks/useMontado";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_panel/trazabilidad")({
  head: () => ({
    meta: [
      { title: "Trazabilidad · SIGED INJUPEM" },
      { name: "description", content: "Recorrido completo de cada expediente documental." },
      { property: "og:title", content: "Trazabilidad · SIGED INJUPEM" },
      { property: "og:description", content: "Recorrido completo de cada expediente documental." },
    ],
  }),
  component: Pagina,
});

function Pagina() {
  const expedientes = useDatosStore((s) => s.expedientes);
  const lotes = useDatosStore((s) => s.lotes);
  const prestamos = useDatosStore((s) => s.prestamos);
  const auditoria = useDatosStore((s) => s.auditoria);
  const montado = useMontado();

  const [texto, setTexto] = useState("");
  const [seleccion, setSeleccion] = useState<string | null>(null);

  const coincidencias = useMemo(() => {
    const q = texto.trim().toLowerCase();
    const base = q
      ? expedientes.filter(
          (e) => e.id.toLowerCase().includes(q) || e.afiliadoNombre.toLowerCase().includes(q),
        )
      : expedientes;
    return base.slice(0, 12);
  }, [expedientes, texto]);

  const actual = expedientes.find((e) => e.id === seleccion) ?? coincidencias[0];
  const lote = lotes.find((l) => l.id === actual?.ubicacionFisica.lote) ?? lotes[0];
  const prestamosExp = prestamos.filter((p) => p.expedienteId === actual?.id);
  const eventos = auditoria.filter((a) => a.entidadId === actual?.id).slice(0, 8);

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Trazabilidad documental"
        descripcion="Recorrido completo de un expediente: digitalización, ubicación física, préstamos y bitácora."
        migas={[{ etiqueta: "Archivo" }, { etiqueta: "Trazabilidad" }]}
      />

      <div className="relative max-w-xl">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Buscar expediente por código o nombre del afiliado"
          className="pl-9"
          aria-label="Buscar expediente"
        />
      </div>

      {coincidencias.length === 0 || !actual ? (
        <EmptyState
          icono={FileStack}
          titulo="Sin coincidencias"
          descripcion="No se encontró un expediente con ese criterio de búsqueda."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
          <div className="space-y-1 rounded-xl border border-border bg-card p-3">
            <p className="px-2 pb-1 text-xs uppercase tracking-wide text-muted-foreground">
              Resultados ({coincidencias.length})
            </p>
            {coincidencias.map((e) => (
              <Button
                key={e.id}
                variant="ghost"
                onClick={() => setSeleccion(e.id)}
                className={cn(
                  "h-auto w-full flex-col items-start gap-0.5 px-3 py-2 text-left",
                  actual.id === e.id && "bg-primary-soft text-primary",
                )}
              >
                <span className="num text-sm font-medium">{e.id}</span>
                <span className="w-full truncate text-xs text-muted-foreground">
                  {e.afiliadoNombre}
                </span>
              </Button>
            ))}
          </div>

          <div className="space-y-6">
            <section className="rounded-xl border border-border bg-card p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-base font-semibold text-foreground">
                  {actual.id} · {actual.afiliadoNombre}
                </h2>
                <StatusBadge estado={actual.estado} catalogo={estadosExpediente} />
              </div>
              <ListaDatos
                columnas={3}
                datos={[
                  { etiqueta: "Sede", valor: actual.ubicacionFisica.sede },
                  { etiqueta: "Depósito", valor: actual.ubicacionFisica.deposito },
                  { etiqueta: "Estante", valor: actual.ubicacionFisica.estante },
                  { etiqueta: "Caja", valor: <span className="num">{actual.ubicacionFisica.caja}</span> },
                  { etiqueta: "Lote", valor: <span className="num">{actual.ubicacionFisica.lote}</span> },
                  {
                    etiqueta: "Folios",
                    valor: <span className="num">{formatearNumero(actual.totalFolios)}</span>,
                  },
                  { etiqueta: "Digitalizado por", valor: actual.digitalizadoPor },
                  {
                    etiqueta: "Fecha de digitalización",
                    valor: <span className="num">{formatearFecha(actual.fechaDigitalizacion)}</span>,
                  },
                  { etiqueta: "Revisado por", valor: actual.revisadoPor ?? "Pendiente" },
                ]}
              />
            </section>

            {lote && (
              <section className="rounded-xl border border-border bg-card p-5">
                <h2 className="mb-5 font-display text-base font-semibold text-foreground">
                  Recorrido por estaciones · Lote {lote.id}
                </h2>
                <HojaRuta pasos={lote.pasos} />
              </section>
            )}

            <section className="rounded-xl border border-border bg-card p-5">
              <h2 className="mb-4 font-display text-base font-semibold text-foreground">
                Préstamos del expediente
              </h2>
              {prestamosExp.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Este expediente no registra salidas del archivo físico.
                </p>
              ) : (
                <ul className="space-y-3">
                  {prestamosExp.map((p) => (
                    <li key={p.id} className="flex flex-wrap items-center gap-3 text-sm">
                      <span className="num font-medium text-foreground">{p.id}</span>
                      <span className="text-muted-foreground">{p.solicitante}</span>
                      <span className="num text-xs text-muted-foreground">
                        {formatearFecha(p.fechaSalida)}
                      </span>
                      <StatusBadge estado={p.estado} catalogo={estadosGenericos} sinIcono />
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-xl border border-border bg-card p-5">
              <h2 className="mb-4 font-display text-base font-semibold text-foreground">
                Bitácora del expediente
              </h2>
              {eventos.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Aún no se registran eventos de auditoría para este expediente.
                </p>
              ) : (
                <ul className="space-y-3">
                  {eventos.map((e) => (
                    <li key={e.id} className="border-l-2 border-border pl-3">
                      <p className="text-sm text-foreground">{e.detalle}</p>
                      <p className="num text-xs text-muted-foreground">
                        {e.usuario} · {montado ? formatearFechaHora(e.fecha) : "—"}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
