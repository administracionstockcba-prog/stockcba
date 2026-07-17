// src/components/vencimientos/VencimientosView.tsx
// ─────────────────────────────────────────────────────────────
//  VISTA "VENCIMIENTOS" del dashboard unificado (/dashboard).
//  Dos subvistas: ABM Vencimientos (carga/edición) y Ver
//  Vencimientos (dashboard de solo lectura). La subvista activa la
//  controla el submenú desplegable "Vencimientos" del sidebar
//  (ver Dashboard.tsx), no hay tabs propios acá.
// ─────────────────────────────────────────────────────────────
import AbmVencimientosView from "./AbmVencimientosView";
import VerVencimientosView from "./VerVencimientosView";

export type VistaVencimientos = "ABM" | "VER";

interface Props {
  vista: VistaVencimientos;
}

export default function VencimientosView({ vista }: Props) {
  return vista === "ABM" ? <AbmVencimientosView /> : <VerVencimientosView />;
}
