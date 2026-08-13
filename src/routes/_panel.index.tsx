import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Archive,
  CalendarClock,
  FileStack,
  FileWarning,
  FolderCheck,
  FolderOpen,
  Gauge,
  MapPinOff,
  PenLine,
  ScanLine,
  Timer,
  Truck,
  XCircle,
} from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { KpiCard } from "@/components/comunes/KpiCard";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { Seccion, AvisoDemo } from "@/components/comunes/Piezas";
import { GraficaArea, GraficaBarras, GraficaDona } from "@/components/comunes/Graficas";
import {
  actividadReciente,
  digitalizacionMensual,
  documentosPorArea,
  documentosPorSeccion,
  documentosPorSerie,
  expedientesPorEstado,
  indicadores,
  productividadPorDigitalizador,
  resumenCalidad,
} from "@/nucleo/consultas";
import { ETIQUETA_ACCION } from "@/nucleo/modelo";
import { formatearNumero, formatearTiempoRelativo } from "@/lib/formato";
import { useBase, useConfiguracion } from "@/store/sigedStore";

export const Route = createFileRoute("/_panel/")({
  component: Inicio,
  head: () => ({
    meta: [
      { title: "Inicio · SIGED" },
      {
        name: "description",
        content:
          "Indicadores en vivo de digitalización, expedientes, archivo físico y control de calidad.",
      },
    ],
  }),
});

function Inicio() {
  const base = useBase((b) => b);
  const configuracion = useConfiguracion();

  const kpi = indicadores(base);
  const mensual = digitalizacionMensual(base);
  const porArea = documentosPorArea(base);
  const porSeccion = documentosPorSeccion(base);
  const porSerie = documentosPorSerie(base);
  const porEstado = expedientesPorEstado(base);
  const productividad = productividadPorDigitalizador(base);
  const calidad = resumenCalidad(base);
  const actividad = actividadReciente(base, 10);

  // Serie de apoyo para las minigráficas de las tarjetas: los últimos 12 meses
  // de digitalización, no un arreglo inventado.
  const serieDigitalizacion = mensual.map((m) => m.digitalizados);

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Panel de control"
        descripcion="Todo lo que aparece aquí se calcula sobre los datos del sistema en este momento."
        acciones={configuracion.entornoDemostrativo ? <AvisoDemo /> : undefined}
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          etiqueta="Expedientes"
          valor={kpi.expedientes}
          icono={FolderOpen}
          serie={serieDigitalizacion}
          destacada
        />
        <KpiCard
          etiqueta="Documentos"
          valor={kpi.documentos}
          icono={FileStack}
          serie={serieDigitalizacion}
        />
        <KpiCard etiqueta="Digitalizados hoy" valor={kpi.digitalizadosHoy} icono={ScanLine} />
        <KpiCard
          etiqueta="Digitalizados este mes"
          valor={kpi.digitalizadosMes}
          icono={CalendarClock}
        />
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <TarjetaAtajo
          etiqueta="Pendientes de indexación"
          valor={kpi.pendientesIndexacion}
          icono={PenLine}
          ruta="/documentos"
          tono="advertencia"
        />
        <TarjetaAtajo
          etiqueta="Pendientes de control de calidad"
          valor={kpi.pendientesCalidad}
          icono={Gauge}
          ruta="/calidad"
          tono="advertencia"
        />
        <TarjetaAtajo
          etiqueta="Rechazados"
          valor={kpi.rechazados}
          icono={XCircle}
          ruta="/calidad"
          tono="peligro"
        />
        <TarjetaAtajo
          etiqueta="Documentos sin ubicación física"
          valor={kpi.documentosSinUbicacion}
          icono={MapPinOff}
          ruta="/archivo"
          tono="advertencia"
        />
        <TarjetaAtajo
          etiqueta="Expedientes completos"
          valor={kpi.expedientesCompletos}
          icono={FolderCheck}
          ruta="/expedientes"
          tono="exito"
        />
        <TarjetaAtajo
          etiqueta="Expedientes incompletos"
          valor={kpi.expedientesIncompletos}
          icono={FileWarning}
          ruta="/expedientes"
          tono="advertencia"
        />
        <TarjetaAtajo
          etiqueta="Préstamos activos"
          valor={kpi.prestamosActivos}
          icono={Truck}
          ruta="/prestamos"
          tono="info"
        />
        <TarjetaAtajo
          etiqueta="Préstamos vencidos"
          valor={kpi.prestamosVencidos}
          icono={Timer}
          ruta="/prestamos"
          tono="peligro"
        />
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Seccion
            titulo="Digitalización mensual"
            descripcion="Documentos cargados, validados y archivados en los últimos 12 meses."
          >
            <GraficaArea
              datos={mensual}
              claveX="mes"
              series={[
                { clave: "digitalizados", nombre: "Digitalizados" },
                { clave: "validados", nombre: "Validados" },
                { clave: "archivados", nombre: "Archivados" },
              ]}
            />
          </Seccion>
        </div>

        <Seccion titulo="Expedientes por estado" descripcion="Distribución del ciclo de vida.">
          <GraficaDona datos={porEstado} claveNombre="estado" claveValor="cantidad" />
        </Seccion>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Seccion titulo="Documentos por área" descripcion="Unidad organizativa responsable.">
          <GraficaBarras
            datos={porArea}
            claveX="nombre"
            claveY="cantidad"
            nombre="Documentos"
            horizontal
          />
        </Seccion>
        <Seccion
          titulo="Documentos por serie documental"
          descripcion="Diez series con más volumen."
        >
          <GraficaBarras
            datos={porSerie}
            claveX="nombre"
            claveY="cantidad"
            nombre="Documentos"
            horizontal
          />
        </Seccion>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Seccion
          titulo="Documentos por categoría"
          descripcion="Sección del cuadro de clasificación."
        >
          <GraficaBarras
            datos={porSeccion}
            claveX="nombre"
            claveY="cantidad"
            nombre="Documentos"
            horizontal
            altura={300}
          />
        </Seccion>

        <Seccion
          titulo="Productividad por digitalizador"
          descripcion="Documentos cargados por cada operador."
        >
          <GraficaBarras
            datos={productividad}
            claveX="digitalizador"
            claveY="documentos"
            nombre="Documentos"
            horizontal
            altura={300}
          />
        </Seccion>

        <Seccion titulo="Control de calidad" descripcion="Resultado de las revisiones registradas.">
          <div className="space-y-4">
            <div className="rounded-lg border border-border p-4 text-center">
              <p className="num font-display text-3xl font-semibold text-foreground">
                {calidad.tasaAprobacion}%
              </p>
              <p className="text-xs text-muted-foreground">
                de aprobación sobre {formatearNumero(calidad.total)} revisiones
              </p>
            </div>
            <GraficaDona
              datos={[
                { resultado: "Aprobados", cantidad: calidad.aprobados },
                { resultado: "Rechazados", cantidad: calidad.rechazados },
                { resultado: "Correcciones", cantidad: calidad.correcciones },
              ]}
              claveNombre="resultado"
              claveValor="cantidad"
              altura={190}
            />
          </div>
        </Seccion>
      </div>

      <Seccion
        titulo="Actividad reciente"
        descripcion="Últimos eventos registrados en la bitácora de auditoría."
        acciones={
          <Link to="/auditoria" className="text-xs font-medium text-primary hover:underline">
            Ver auditoría completa
          </Link>
        }
      >
        <ul className="divide-y divide-border">
          {actividad.map((evento) => (
            <li key={evento.id} className="flex flex-wrap items-center gap-2 py-2.5">
              <StatusBadge estado={evento.resultado} />
              <span className="text-sm text-foreground">{ETIQUETA_ACCION[evento.accion]}</span>
              <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                {evento.contexto}
              </span>
              <span className="text-xs text-muted-foreground">{evento.usuarioNombre}</span>
              <span className="text-[11px] text-muted-foreground">
                {formatearTiempoRelativo(evento.fecha)}
              </span>
            </li>
          ))}
        </ul>
      </Seccion>

      <Seccion
        titulo="Retención documental"
        descripcion="Documentos que se acercan al fin de su plazo en archivo de gestión."
        acciones={
          <Link to="/retencion" className="text-xs font-medium text-primary hover:underline">
            Ver retención
          </Link>
        }
      >
        <p className="flex items-center gap-2 text-sm text-foreground">
          <Archive className="size-4 text-muted-foreground" aria-hidden="true" />
          <strong className="num">{formatearNumero(kpi.proximosRetencion)}</strong>
          documentos cumplen su plazo dentro de los próximos 180 días.
        </p>
      </Seccion>
    </div>
  );
}

function TarjetaAtajo({
  etiqueta,
  valor,
  icono: Icono,
  ruta,
  tono,
}: {
  etiqueta: string;
  valor: number;
  icono: typeof Archive;
  ruta: string;
  tono: string;
}) {
  return (
    <Link
      to={ruta as never}
      className="group flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-accent/40"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground group-hover:bg-background">
        <Icono className="size-4" aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="num block font-display text-xl font-semibold text-foreground">
          {formatearNumero(valor)}
        </span>
        <span className="block truncate text-xs text-muted-foreground">{etiqueta}</span>
      </span>
      <span
        aria-hidden="true"
        className={`ml-auto h-8 w-1 shrink-0 rounded-full ${TONOS_ATAJO[tono] ?? "bg-border"}`}
      />
    </Link>
  );
}

const TONOS_ATAJO: Record<string, string> = {
  exito: "bg-success",
  advertencia: "bg-warning",
  peligro: "bg-destructive",
  info: "bg-info",
};
