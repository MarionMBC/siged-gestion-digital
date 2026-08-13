import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { FileText, FolderOpen } from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { NAVEGACION } from "@/lib/navegacion";
import { puede } from "@/nucleo/permisos";
import { useSesionStore } from "@/store/sesionStore";
import { useBase } from "@/store/sigedStore";
import { useUiStore } from "@/store/uiStore";

export function PaletaComandos() {
  const abierta = useUiStore((s) => s.paletaAbierta);
  const establecerPaleta = useUiStore((s) => s.establecerPaleta);
  const establecerAtajos = useUiStore((s) => s.establecerAtajos);
  const navegar = useNavigate();
  const rol = useSesionStore((s) => s.rol);
  const [consulta, setConsulta] = useState("");

  const documentos = useBase((b) => b.documentos);
  const expedientes = useBase((b) => b.expedientes);

  const termino = consulta.trim().toLowerCase();
  const docsCoincidentes =
    termino.length >= 2
      ? documentos
          .filter(
            (d) =>
              d.titulo.toLowerCase().includes(termino) || d.codigo.toLowerCase().includes(termino),
          )
          .slice(0, 5)
      : [];
  const expsCoincidentes =
    termino.length >= 2
      ? expedientes
          .filter(
            (e) =>
              e.titulo.toLowerCase().includes(termino) ||
              e.codigo.toLowerCase().includes(termino) ||
              (e.personaNombre ?? "").toLowerCase().includes(termino),
          )
          .slice(0, 5)
      : [];

  useEffect(() => {
    const manejar = (evento: KeyboardEvent) => {
      if (evento.key.toLowerCase() === "k" && (evento.metaKey || evento.ctrlKey)) {
        evento.preventDefault();
        establecerPaleta(!useUiStore.getState().paletaAbierta);
      }
      if (evento.key === "?" && evento.shiftKey) {
        const destino = evento.target as HTMLElement | null;
        const escribiendo =
          destino instanceof HTMLInputElement ||
          destino instanceof HTMLTextAreaElement ||
          destino?.isContentEditable;
        if (!escribiendo) {
          evento.preventDefault();
          establecerAtajos(true);
        }
      }
    };
    document.addEventListener("keydown", manejar);
    return () => document.removeEventListener("keydown", manejar);
  }, [establecerPaleta, establecerAtajos]);

  const ir = (ruta: string) => {
    establecerPaleta(false);
    setConsulta("");
    void navegar({ to: ruta as never });
  };

  return (
    <CommandDialog open={abierta} onOpenChange={establecerPaleta}>
      <CommandInput
        placeholder="Buscar módulos, expedientes o documentos..."
        value={consulta}
        onValueChange={setConsulta}
      />
      <CommandList>
        <CommandEmpty>No se encontraron resultados.</CommandEmpty>

        {expsCoincidentes.length > 0 && (
          <CommandGroup heading="Expedientes">
            {expsCoincidentes.map((expediente) => (
              <CommandItem
                key={expediente.id}
                value={`${expediente.codigo} ${expediente.titulo}`}
                onSelect={() => ir(`/expedientes/${expediente.id}`)}
              >
                <FolderOpen className="size-4 text-muted-foreground" aria-hidden="true" />
                <span className="truncate">{expediente.titulo}</span>
                <span className="num ml-auto text-xs text-muted-foreground">
                  {expediente.codigo}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {docsCoincidentes.length > 0 && (
          <CommandGroup heading="Documentos">
            {docsCoincidentes.map((documento) => (
              <CommandItem
                key={documento.id}
                value={`${documento.codigo} ${documento.titulo}`}
                onSelect={() => ir(`/documentos/${documento.id}`)}
              >
                <FileText className="size-4 text-muted-foreground" aria-hidden="true" />
                <span className="truncate">{documento.titulo}</span>
                <span className="num ml-auto text-xs text-muted-foreground">
                  {documento.codigo}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {NAVEGACION.map((grupo) => {
          const visibles = grupo.elementos.filter((e) => puede(rol, e.modulo, "ver"));
          if (visibles.length === 0) return null;
          return (
            <CommandGroup key={grupo.titulo} heading={grupo.titulo}>
              {visibles.map((elemento) => {
                const Icono = elemento.icono;
                return (
                  <CommandItem
                    key={elemento.ruta}
                    value={`${elemento.etiqueta} ${elemento.descripcion}`}
                    onSelect={() => ir(elemento.ruta)}
                  >
                    <Icono className="size-4 text-muted-foreground" aria-hidden="true" />
                    <span>{elemento.etiqueta}</span>
                    <span className="ml-auto truncate text-xs text-muted-foreground">
                      {elemento.descripcion}
                    </span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          );
        })}
      </CommandList>
    </CommandDialog>
  );
}
