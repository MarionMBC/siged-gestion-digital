import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { NAVEGACION } from "@/lib/navegacion";
import { useUiStore } from "@/store/uiStore";

export function PaletaComandos() {
  const abierta = useUiStore((s) => s.paletaAbierta);
  const establecerPaleta = useUiStore((s) => s.establecerPaleta);
  const establecerAtajos = useUiStore((s) => s.establecerAtajos);
  const navegar = useNavigate();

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

  return (
    <CommandDialog open={abierta} onOpenChange={establecerPaleta}>
      <CommandInput placeholder="Buscar módulos, trámites o afiliados..." />
      <CommandList>
        <CommandEmpty>No se encontraron resultados.</CommandEmpty>
        {NAVEGACION.map((grupo) => (
          <CommandGroup key={grupo.titulo} heading={grupo.titulo}>
            {grupo.elementos.map((elemento) => {
              const Icono = elemento.icono;
              return (
                <CommandItem
                  key={elemento.ruta}
                  value={`${elemento.etiqueta} ${elemento.descripcion}`}
                  onSelect={() => {
                    establecerPaleta(false);
                    void navegar({ to: elemento.ruta as never });
                  }}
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
        ))}
      </CommandList>
    </CommandDialog>
  );
}
