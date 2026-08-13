import { HardHat } from "lucide-react";
import { EmptyState } from "@/components/comunes/EmptyState";
import { PageHeader } from "@/components/comunes/PageHeader";

interface EnConstruccionProps {
  titulo: string;
  descripcion: string;
}

export function EnConstruccion({ titulo, descripcion }: EnConstruccionProps) {
  return (
    <div className="space-y-6">
      <PageHeader titulo={titulo} descripcion={descripcion} />
      <EmptyState
        icono={HardHat}
        titulo="Módulo en preparación"
        descripcion="Esta sección se habilitará en la siguiente fase de construcción del sistema."
      />
    </div>
  );
}
