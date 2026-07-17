// src/components/mayorista/AppMayorista.tsx
import { useState } from "react";
import { DEMO_MODE } from "../../lib/demo";
import type { Perfil } from "../../lib/useAuth";
import AuthGate from "../auth/AuthGate";
import HeaderMayorista from "./HeaderMayorista";
import PresupuestoMayorista from "./PresupuestoMayorista";
import ConsultaUxB from "./ConsultaUxB";
import ImagenesProducto from "./ImagenesProducto";
import MapaVentas from "./MapaVentas";
import ListaExcel from "./ListaExcel";
import GeneradorFlyer from "./GeneradorFlyer";

// ─── Portal (ya autenticado) ──────────────────────────────
function PortalMayorista({ perfil, onLogout }: { perfil: Perfil; onLogout: () => void }) {
  // Si viene ?punto= en la URL, abrir directamente el mapa
  const [seccion, setSeccion] = useState(() => {
    if (typeof window !== "undefined") {
      const p = new URLSearchParams(window.location.search);
      if (p.has("punto")) return "mapa";
    }
    return "presupuesto";
  });

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#FFF3EC" }}>
      <HeaderMayorista
        usuario={perfil.usuario}
        rol={perfil.rol}
        onLogout={onLogout}
        seccion={seccion}
        onSeccion={setSeccion}
      />
      <main style={{ flex: 1 }}>
        {seccion === "presupuesto" && <PresupuestoMayorista />}
        {seccion === "uxb"         && <ConsultaUxB />}
        {seccion === "imagenes"    && <ImagenesProducto />}
        {seccion === "mapa"        && <MapaVentas usuario={perfil.usuario} />}
        {seccion === "lista"       && <ListaExcel />}
        {seccion === "flyer"       && <GeneradorFlyer />}
      </main>
    </div>
  );
}

// ─── Entry ────────────────────────────────────────────────
// Acceden superadmin (acceso total) y mayorista. El rol queda
// disponible en `perfil.rol` para gatear futuras secciones.
const DEMO_PERFIL: Perfil = { usuario: "demo", rol: "superadmin" };

export default function AppMayorista() {
  if (DEMO_MODE) {
    return <PortalMayorista perfil={DEMO_PERFIL} onLogout={() => {}} />;
  }

  return (
    <AuthGate rolesPermitidos={["superadmin", "mayorista"]}>
      {({ perfil, signOut }) => (
        <PortalMayorista perfil={perfil} onLogout={() => signOut()} />
      )}
    </AuthGate>
  );
}
