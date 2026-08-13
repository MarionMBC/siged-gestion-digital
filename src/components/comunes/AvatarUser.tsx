import { cn } from "@/lib/utils";
import { iniciales } from "@/lib/formato";

const paletas = [
  "bg-primary-soft text-primary",
  "bg-info-soft text-info",
  "bg-success-soft text-success",
  "bg-accent-soft text-accent-foreground dark:text-accent",
  "bg-warning-soft text-warning",
  "bg-secondary text-secondary-foreground",
];

const tamanos = {
  xs: "size-6 text-[10px]",
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-14 text-lg",
  xl: "size-20 text-2xl",
};

interface AvatarUserProps {
  nombre: string;
  tamano?: keyof typeof tamanos;
  className?: string;
}

export function AvatarUser({ nombre, tamano = "md", className }: AvatarUserProps) {
  let suma = 0;
  for (let i = 0; i < nombre.length; i += 1) suma += nombre.charCodeAt(i);
  const paleta = paletas[suma % paletas.length];

  return (
    <span
      role="img"
      aria-label={`Avatar de ${nombre}`}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold uppercase",
        paleta,
        tamanos[tamano],
        className,
      )}
    >
      {iniciales(nombre)}
    </span>
  );
}
