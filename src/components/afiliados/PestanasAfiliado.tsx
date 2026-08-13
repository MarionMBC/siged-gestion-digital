import { Link } from "@tanstack/react-router";
import type { Afiliado } from "@/types/dominio";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ListaDatos } from "@/components/comunes/ListaDatos";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { EmptyState } from "@/components/comunes/EmptyState";
import { estadosExpediente, estadosTramite } from "@/lib/estados";
import {
  formatearFecha,
  formatearFechaHora,
  formatearIdentidad,
  formatearLempiras,
  formatearNumero,
} from "@/lib/formato";
import { useDatosStore } from "@/store/datosStore";
import { FileQuestion } from "lucide-react";

const PESTANAS = [
  ["generales", "Generales"],
  ["laboral", "Laboral"],
  ["aportaciones", "Aportaciones"],
  ["beneficiarios", "Beneficiarios"],
  ["expediente", "Expediente"],
  ["tramites", "Trámites"],
  ["documentos", "Documentos"],
  ["bitacora", "Bitácora"],
] as const;

export function PestanasAfiliado({ afiliado }: { afiliado: Afiliado }) {
  const expediente = useDatosStore((s) => s.expedientes).find(
    (e) => e.afiliadoId === afiliado.id,
  );
  const tramites = useDatosStore((s) => s.tramites).filter(
    (t) => t.afiliadoId === afiliado.id,
  );
  const bitacora = useDatosStore((s) => s.auditoria)
    .filter((e) => e.entidadId === afiliado.id)
    .slice(0, 10);

  return (
    <Tabs defaultValue="generales" className="w-full">
      <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1">
        {PESTANAS.map(([clave, etiqueta]) => (
          <TabsTrigger key={clave} value={clave}>
            {etiqueta}
          </TabsTrigger>
        ))}
      </TabsList>

      <div className="mt-4 rounded-xl border border-border bg-card p-5">
        <TabsContent value="generales">
          <ListaDatos
            datos={[
              { etiqueta: "Nombre completo", valor: `${afiliado.nombres} ${afiliado.apellidos}` },
              { etiqueta: "Identidad", valor: formatearIdentidad(afiliado.identidad) },
              { etiqueta: "Fecha de nacimiento", valor: formatearFecha(afiliado.fechaNacimiento) },
              { etiqueta: "Sexo", valor: afiliado.sexo === "F" ? "Femenino" : "Masculino" },
              { etiqueta: "Teléfono", valor: afiliado.telefono },
              { etiqueta: "Correo", valor: afiliado.correo },
              { etiqueta: "Domicilio", valor: afiliado.direccion },
              {
                etiqueta: "Ubicación",
                valor: `${afiliado.municipio}, ${afiliado.departamento}`,
              },
            ]}
          />
        </TabsContent>

        <TabsContent value="laboral">
          <ListaDatos
            datos={[
              { etiqueta: "Institución", valor: afiliado.institucion },
              { etiqueta: "Cargo", valor: afiliado.cargo },
              { etiqueta: "Fecha de ingreso", valor: formatearFecha(afiliado.fechaIngreso) },
              { etiqueta: "Años de servicio", valor: `${afiliado.anosServicio} años` },
              { etiqueta: "Salario base", valor: formatearLempiras(afiliado.salarioBase) },
              { etiqueta: "Código de afiliado", valor: afiliado.id },
            ]}
          />
        </TabsContent>

        <TabsContent value="aportaciones">
          <ListaDatos
            columnas={3}
            datos={[
              { etiqueta: "Aportación mensual", valor: formatearLempiras(afiliado.aportacionMensual) },
              { etiqueta: "Total aportado", valor: formatearLempiras(afiliado.totalAportado) },
              {
                etiqueta: "Meses cotizados",
                valor: formatearNumero(afiliado.anosServicio * 12),
              },
            ]}
          />
        </TabsContent>

        <TabsContent value="beneficiarios">
          {afiliado.beneficiarios.length === 0 ? (
            <EmptyState
              icono={FileQuestion}
              titulo="Sin beneficiarios registrados"
              descripcion="El afiliado aún no ha designado beneficiarios en ventanilla."
            />
          ) : (
            <ul className="divide-y divide-border">
              {afiliado.beneficiarios.map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{b.nombre}</p>
                    <p className="num text-xs text-muted-foreground">
                      {formatearIdentidad(b.identidad)} · {b.parentesco}
                    </p>
                  </div>
                  <span className="num text-sm font-semibold text-foreground">{b.porcentaje}%</span>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="expediente">
          {expediente ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Link
                  to="/expedientes/$id"
                  params={{ id: expediente.id }}
                  className="num font-medium text-primary hover:underline"
                >
                  {expediente.id}
                </Link>
                <StatusBadge estado={expediente.estado} catalogo={estadosExpediente} />
              </div>
              <ListaDatos
                columnas={3}
                datos={[
                  { etiqueta: "Folios", valor: formatearNumero(expediente.totalFolios) },
                  { etiqueta: "Documentos", valor: formatearNumero(expediente.totalDocumentos) },
                  { etiqueta: "Completitud", valor: `${expediente.completitud}%` },
                  { etiqueta: "Caja", valor: expediente.ubicacionFisica.caja },
                  { etiqueta: "Depósito", valor: expediente.ubicacionFisica.deposito },
                  { etiqueta: "Sede", valor: expediente.ubicacionFisica.sede },
                ]}
              />
            </div>
          ) : (
            <EmptyState
              icono={FileQuestion}
              titulo="Sin expediente digitalizado"
              descripcion="Aún no se ha creado el expediente digital de este afiliado."
            />
          )}
        </TabsContent>

        <TabsContent value="tramites">
          {tramites.length === 0 ? (
            <EmptyState icono={FileQuestion} titulo="Sin trámites registrados" />
          ) : (
            <ul className="divide-y divide-border">
              {tramites.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link
                      to="/tramites/$id"
                      params={{ id: t.id }}
                      className="num text-sm font-medium text-foreground hover:text-primary"
                    >
                      {t.id}
                    </Link>
                    <p className="truncate text-xs text-muted-foreground">
                      {t.tipo} · recibido el {formatearFecha(t.fechaRecepcion)}
                    </p>
                  </div>
                  <StatusBadge estado={t.estado} catalogo={estadosTramite} />
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="documentos">
          {expediente ? (
            <ul className="divide-y divide-border">
              {expediente.documentos.slice(0, 12).map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm text-foreground">{d.nombre}</p>
                    <p className="num text-xs text-muted-foreground">
                      {d.formato} · {d.folios} folios · {d.calidadDPI} DPI
                    </p>
                  </div>
                  <span className="num text-xs text-muted-foreground">
                    {formatearFecha(d.fechaCarga)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icono={FileQuestion} titulo="Sin documentos cargados" />
          )}
        </TabsContent>

        <TabsContent value="bitacora">
          {bitacora.length === 0 ? (
            <EmptyState icono={FileQuestion} titulo="Sin movimientos en bitácora" />
          ) : (
            <ol className="space-y-3">
              {bitacora.map((e) => (
                <li key={e.id} className="border-l-2 border-border pl-3">
                  <p className="text-sm text-foreground">{e.detalle}</p>
                  <p className="text-xs text-muted-foreground">
                    {e.usuario} · {e.modulo} · {formatearFechaHora(e.fecha)}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </TabsContent>
      </div>
    </Tabs>
  );
}
