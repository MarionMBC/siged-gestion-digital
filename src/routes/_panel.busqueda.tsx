import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { FileStack, FolderOpen, Search, SearchX, Users } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { EmptyState } from "@/components/comunes/EmptyState";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { estadosAfiliado, estadosExpediente, estadosTramite } from "@/lib/estados";
import { formatearFecha, formatearIdentidad, formatearNumero } from "@/lib/formato";
import { useDatosStore } from "@/store/datosStore";

export const Route = createFileRoute("/_panel/busqueda")({
  head: () => ({
    meta: [
      { title: "Búsqueda avanzada · SIGED INPREMA" },
      { name: "description", content: "Consulta transversal de afiliados, expedientes y trámites." },
      { property: "og:title", content: "Búsqueda avanzada · SIGED INPREMA" },
      {
        property: "og:description",
        content: "Consulta transversal de afiliados, expedientes y trámites.",
      },
    ],
  }),
  component: Pagina,
});

const SUGERENCIAS = ["Jubilación", "Tegucigalpa", "0801", "EXP-2026", "TRM-2026"];

function Pagina() {
  const afiliados = useDatosStore((s) => s.afiliados);
  const expedientes = useDatosStore((s) => s.expedientes);
  const tramites = useDatosStore((s) => s.tramites);

  const [texto, setTexto] = useState("");
  const [ambito, setAmbito] = useState("todo");

  const q = texto.trim().toLowerCase();

  const resAfiliados = useMemo(
    () =>
      !q
        ? []
        : afiliados
            .filter(
              (a) =>
                `${a.nombres} ${a.apellidos}`.toLowerCase().includes(q) ||
                a.identidad.includes(q) ||
                a.id.toLowerCase().includes(q) ||
                a.institucion.toLowerCase().includes(q) ||
                a.departamento.toLowerCase().includes(q),
            )
            .slice(0, 20),
    [afiliados, q],
  );

  const resExpedientes = useMemo(
    () =>
      !q
        ? []
        : expedientes
            .filter(
              (e) =>
                e.id.toLowerCase().includes(q) ||
                e.afiliadoNombre.toLowerCase().includes(q) ||
                e.ubicacionFisica.sede.toLowerCase().includes(q) ||
                e.ubicacionFisica.caja.toLowerCase().includes(q),
            )
            .slice(0, 20),
    [expedientes, q],
  );

  const resTramites = useMemo(
    () =>
      !q
        ? []
        : tramites
            .filter(
              (t) =>
                t.id.toLowerCase().includes(q) ||
                t.tipo.toLowerCase().includes(q) ||
                t.afiliadoNombre.toLowerCase().includes(q) ||
                t.responsable.toLowerCase().includes(q) ||
                t.sede.toLowerCase().includes(q),
            )
            .slice(0, 20),
    [tramites, q],
  );

  const total = resAfiliados.length + resExpedientes.length + resTramites.length;
  const mostrar = (clave: string) => ambito === "todo" || ambito === clave;

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Búsqueda avanzada"
        descripcion="Consulta transversal sobre el padrón de afiliados, los expedientes digitales y los trámites institucionales."
        migas={[{ etiqueta: "Control" }, { etiqueta: "Búsqueda" }]}
      />

      <div className="space-y-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Nombre, identidad, código de expediente, trámite, sede o institución"
            className="h-12 pl-11 text-base"
            aria-label="Término de búsqueda"
            autoFocus
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">Sugerencias:</span>
          {SUGERENCIAS.map((s) => (
            <Button key={s} variant="suave" size="sm" onClick={() => setTexto(s)}>
              {s}
            </Button>
          ))}
        </div>

        <Tabs value={ambito} onValueChange={setAmbito}>
          <TabsList>
            <TabsTrigger value="todo">Todo ({total})</TabsTrigger>
            <TabsTrigger value="afiliados">Afiliados ({resAfiliados.length})</TabsTrigger>
            <TabsTrigger value="expedientes">Expedientes ({resExpedientes.length})</TabsTrigger>
            <TabsTrigger value="tramites">Trámites ({resTramites.length})</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {!q ? (
        <EmptyState
          icono={Search}
          titulo="Escriba un criterio de búsqueda"
          descripcion="Puede buscar por nombre completo, número de identidad, código institucional, sede o tipo de trámite."
        />
      ) : total === 0 ? (
        <EmptyState
          icono={SearchX}
          titulo="Sin coincidencias"
          descripcion={`No se encontraron registros para "${texto}".`}
        />
      ) : (
        <div className="space-y-8">
          {mostrar("afiliados") && resAfiliados.length > 0 && (
            <section className="space-y-3">
              <h2 className="flex items-center gap-2 font-display text-sm font-semibold text-foreground">
                <Users className="size-4 text-primary" aria-hidden="true" />
                Afiliados
              </h2>
              <ul className="grid gap-3 md:grid-cols-2">
                {resAfiliados.map((a) => (
                  <li key={a.id}>
                    <Link
                      to="/afiliados/$id"
                      params={{ id: a.id }}
                      className="block rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/50"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground">
                            {a.nombres} {a.apellidos}
                          </p>
                          <p className="num text-xs text-muted-foreground">
                            {formatearIdentidad(a.identidad)} · {a.id}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {a.cargo} · {a.institucion}
                          </p>
                        </div>
                        <StatusBadge estado={a.estado} catalogo={estadosAfiliado} sinIcono />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {mostrar("expedientes") && resExpedientes.length > 0 && (
            <section className="space-y-3">
              <h2 className="flex items-center gap-2 font-display text-sm font-semibold text-foreground">
                <FolderOpen className="size-4 text-primary" aria-hidden="true" />
                Expedientes
              </h2>
              <ul className="grid gap-3 md:grid-cols-2">
                {resExpedientes.map((e) => (
                  <li key={e.id}>
                    <Link
                      to="/expedientes/$id"
                      params={{ id: e.id }}
                      className="block rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/50"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="num truncate font-medium text-foreground">{e.id}</p>
                          <p className="truncate text-xs text-muted-foreground">
                            {e.afiliadoNombre}
                          </p>
                          <p className="num text-xs text-muted-foreground">
                            {formatearNumero(e.totalFolios)} folios ·{" "}
                            {e.ubicacionFisica.sede} · Caja {e.ubicacionFisica.caja}
                          </p>
                        </div>
                        <StatusBadge estado={e.estado} catalogo={estadosExpediente} sinIcono />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {mostrar("tramites") && resTramites.length > 0 && (
            <section className="space-y-3">
              <h2 className="flex items-center gap-2 font-display text-sm font-semibold text-foreground">
                <FileStack className="size-4 text-primary" aria-hidden="true" />
                Trámites
              </h2>
              <ul className="grid gap-3 md:grid-cols-2">
                {resTramites.map((t) => (
                  <li key={t.id}>
                    <Link
                      to="/tramites/$id"
                      params={{ id: t.id }}
                      className="block rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/50"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="num truncate font-medium text-foreground">{t.id}</p>
                          <p className="truncate text-xs text-muted-foreground">{t.tipo}</p>
                          <p className="num text-xs text-muted-foreground">
                            {t.afiliadoNombre} · recibido {formatearFecha(t.fechaRecepcion)}
                          </p>
                        </div>
                        <StatusBadge estado={t.estado} catalogo={estadosTramite} sinIcono />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
