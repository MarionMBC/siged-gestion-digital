import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { FolderSearch } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { EmptyState } from "@/components/comunes/EmptyState";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { IndiceDocumentos } from "@/components/expedientes/IndiceDocumentos";
import { PanelDocumento } from "@/components/expedientes/PanelDocumento";
import { VisorDocumento } from "@/components/expedientes/VisorDocumento";
import { useExpediente } from "@/store/datosStore";
import { estadosExpediente } from "@/lib/estados";
import { formatearNumero } from "@/lib/formato";

export const Route = createFileRoute("/_panel/expedientes/$id")({
  head: () => ({
    meta: [
      { title: "Visor de expediente · SIGED INJUPEM" },
      {
        name: "description",
        content: "Visor documental con índice, metadatos, anotaciones y texto OCR.",
      },
      { property: "og:title", content: "Visor de expediente · SIGED INJUPEM" },
      {
        property: "og:description",
        content: "Visor documental con índice, metadatos, anotaciones y texto OCR.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Pagina,
});

function Pagina() {
  const { id } = Route.useParams();
  const expediente = useExpediente(id);
  const [seleccionado, setSeleccionado] = useState<string | null>(null);

  if (!expediente) {
    return (
      <EmptyState
        icono={FolderSearch}
        titulo="Expediente no encontrado"
        descripcion={`No existe un expediente con el código ${id} en el acervo digital.`}
      />
    );
  }

  const documentos = expediente.documentos;
  const indice = Math.max(
    0,
    documentos.findIndex((d) => d.id === seleccionado),
  );
  const documento = documentos[indice] ?? documentos[0];

  if (!documento) {
    return <EmptyState icono={FolderSearch} titulo="El expediente no tiene documentos" />;
  }

  const mover = (paso: number) => {
    const siguiente = (indice + paso + documentos.length) % documentos.length;
    setSeleccionado(documentos[siguiente]?.id ?? null);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        titulo={`Expediente ${expediente.id}`}
        descripcion={`${expediente.afiliadoNombre} · ${formatearNumero(expediente.totalFolios)} folios en ${formatearNumero(expediente.totalDocumentos)} documentos`}
        migas={[
          { etiqueta: "Inicio", href: "/" },
          { etiqueta: "Expedientes", href: "/expedientes" },
          { etiqueta: expediente.id },
        ]}
        acciones={<StatusBadge estado={expediente.estado} catalogo={estadosExpediente} />}
      />

      <div className="grid gap-4 xl:grid-cols-[260px_minmax(0,1fr)_320px]">
        <IndiceDocumentos
          documentos={documentos}
          seleccionado={documento.id}
          onSeleccionar={setSeleccionado}
        />
        <VisorDocumento
          documento={documento}
          onAnterior={() => mover(-1)}
          onSiguiente={() => mover(1)}
        />
        <PanelDocumento expediente={expediente} documento={documento} />
      </div>
    </div>
  );
}
