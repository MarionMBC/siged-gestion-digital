import { useEffect, useState } from "react";

/** Indica si el componente ya se hidrató en el navegador. */
export function useMontado(): boolean {
  const [montado, setMontado] = useState(false);
  useEffect(() => setMontado(true), []);
  return montado;
}
