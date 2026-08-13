import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Activity, Search, ShieldAlert, ShieldCheck, Users } from "lucide-react";
import type { EventoAuditoria } from "@/types/dominio";
import { PageHeader } from "@/components/comunes/PageHeader";
import { KpiCard } from "@/components/comunes/KpiCard";
import { EmptyState } from "@/components/comunes/EmptyState";
import { Paginacion } from "@/components/comunes/Paginacion";
import { TarjetaGrafica } from "@/components/panel/TarjetaGrafica";
import { TablaAuditoria } from "@/components/auditoria/TablaAuditoria";
import { DetalleEvento } from "@/components/auditoria/DetalleEvento";
import { MapaCalorActividad } from "@/components/auditoria/MapaCalorActividad";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MODULOS } from "@/data/catalogos";
import { ETIQUETAS_ACCION } from "@/lib/acciones";
import { useDatosStore } from "@/store/datosStore";

export const Route = createFileRoute("/_panel/auditoria")({
  head: () => ({
    meta: [
      { title: "Auditoría · SIGED INJUPEM" },
      { name: "description", content: "Bitácora inalterable de eventos del sistema." },
      { property: "og:title", content: "Auditoría · SIGED INJUPEM" },
      { property: "og:description", content: "Bitácora inalterable de eventos del sistema." },
    ],
  }),
  component: Pagina,
});

const ACCIONES = Object.keys(ETIQUETAS_ACCION) as (keyof typeof ETIQUETAS_ACCION)[];
const POR_PAGINA = 12;

function Pagina() {
  const auditoria = useDatosStore((s) => s.auditoria);
  const [texto, setTexto] = useState("");
  const [accion, setAccion] = useState("todas");
  const [modulo, setModulo] = useState("todos");
  const [resultado, setResultado] = useState("todos");
  const [pagina, setPagina] = useState(1);
  const [seleccionado, setSeleccionado] = useState<EventoAuditoria | null>(null);

  const filtrados = useMemo(() => {
    const q = texto.trim().toLowerCase();
    return auditoria.filter(
      (e) =>
        (!q ||
          e.usuario.toLowerCase().includes(q) ||
          e.entidadId.toLowerCase().includes(q) ||
          e.detalle.toLowerCase().includes(q) ||
          e.ip.includes(q)) &&
        (accion === "todas" || e.accion === accion) &&
        (modulo === "todos" || e.modulo === modulo) &&
        (resultado === "todos" || e.resultado === resultado),
    );
  }, [auditoria, texto, accion, modulo, resultado]);

  const visibles = filtrados.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const denegados = auditoria.filter((e) => e.resultado === "denegado").length;
  const usuariosUnicos = new Set(auditoria.map((e) => e.usuario)).size;
  const criticos = auditoria.filter(
    (e) => e.accion === "eliminacion" || e.accion === "firma",
  ).length;

  const reiniciar = (fn: (v: string) => void) => (v: string) => {
    fn(v);
    setPagina(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Auditoría del sistema"
        descripcion="Bitácora inalterable de accesos, consultas y cambios sobre la información institucional."
        migas={[{ etiqueta: "Control" }, { etiqueta: "Auditoría" }]}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard etiqueta="Eventos registrados" valor={auditoria.length} icono={Activity} destacada />
        <KpiCard etiqueta="Usuarios con actividad" valor={usuariosUnicos} icono={Users} />
        <KpiCard etiqueta="Accesos denegados" valor={denegados} icono={ShieldAlert} />
        <KpiCard etiqueta="Acciones críticas" valor={criticos} icono={ShieldCheck} />
      </div>

      <TarjetaGrafica
        titulo="Mapa de actividad"
        descripcion="Eventos por día de la semana y hora del día"
      >
        <MapaCalorActividad />
      </TarjetaGrafica>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <div className="relative xl:col-span-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={texto}
            onChange={(e) => {
              setTexto(e.target.value);
              setPagina(1);
            }}
            placeholder="Buscar por usuario, registro o IP"
            className="pl-9"
            aria-label="Buscar eventos"
          />
        </div>
        <Select value={accion} onValueChange={reiniciar(setAccion)}>
          <SelectTrigger aria-label="Acción">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas las acciones</SelectItem>
            {ACCIONES.map((a) => (
              <SelectItem key={a} value={a}>
                {ETIQUETAS_ACCION[a]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={modulo} onValueChange={reiniciar(setModulo)}>
          <SelectTrigger aria-label="Módulo">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos los módulos</SelectItem>
            {MODULOS.map((m) => (
              <SelectItem key={m} value={m}>
                {m}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={resultado} onValueChange={reiniciar(setResultado)}>
          <SelectTrigger aria-label="Resultado">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todo resultado</SelectItem>
            <SelectItem value="exitoso">Exitoso</SelectItem>
            <SelectItem value="denegado">Denegado</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtrados.length === 0 ? (
        <EmptyState
          icono={Activity}
          titulo="Sin eventos"
          descripcion="Ningún evento de la bitácora coincide con los filtros aplicados."
        />
      ) : (
        <div className="space-y-4">
          <TablaAuditoria eventos={visibles} onVer={setSeleccionado} />
          <Paginacion
            pagina={pagina}
            porPagina={POR_PAGINA}
            total={filtrados.length}
            onCambiar={setPagina}
          />
        </div>
      )}

      <DetalleEvento evento={seleccionado} onCerrar={() => setSeleccionado(null)} />
    </div>
  );
}
