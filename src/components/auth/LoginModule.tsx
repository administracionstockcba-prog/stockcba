// src/components/auth/LoginModule.tsx
// ─────────────────────────────────────────────────────────────
//  MÓDULO DE LOGIN (independiente, ruta /login)
//  No pertenece a ningún área. Su única responsabilidad es
//  autenticar y, según el rol, redirigir a la vista que corresponde.
//
//  Flujo:
//    1) Sin sesión          → muestra el formulario <Login>.
//    2) Logueado sin perfil → aviso "tu usuario no tiene perfil".
//    3) Logueado con perfil → redirige a ?next= (si es válido) o,
//                             en su defecto, a la vista del rol.
// ─────────────────────────────────────────────────────────────
import { useEffect } from "react";
import { useAuth } from "../../lib/useAuth";
import { rutaParaRol } from "../../lib/roles";
import Login from "./Login";

export default function LoginModule({ titulo = "Acceso" }: { titulo?: string }) {
  const { loading, session, perfil, signOut } = useAuth();

  // Una vez logueado y con perfil, redirigir a la vista del rol.
  useEffect(() => {
    if (loading || !session || !perfil) return;
    const params = new URLSearchParams(window.location.search);
    const next = params.get("next");
    // Solo aceptamos rutas internas (evita open-redirect).
    const destino = next && next.startsWith("/") ? next : rutaParaRol(perfil.rol);
    window.location.replace(destino);
  }, [loading, session, perfil]);

  // Cargando, o ya logueado y a punto de redirigir.
  if (loading || (session && perfil)) {
    return (
      <Pantalla>
        <div className="rep-spinner" />
        <span style={{ color: "rgba(255,255,255,0.7)", fontSize: 14, fontWeight: 600 }}>
          {loading ? "Cargando…" : "Redirigiendo…"}
        </span>
      </Pantalla>
    );
  }

  // Logueado pero sin fila en `usuarios`: no se le asignó perfil/rol.
  if (session && !perfil) {
    return (
      <Pantalla>
        <p style={{ color: "#fff", fontSize: 15, fontWeight: 700 }}>Tu usuario no tiene un perfil asignado.</p>
        <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 13 }}>Pedile al administrador que cargue tu rol.</p>
        <button onClick={() => signOut()} style={btnStyle}>Cerrar sesión</button>
      </Pantalla>
    );
  }

  return <Login titulo={titulo} />;
}

function Pantalla({ children }: { children: React.ReactNode }) {
  return (
    <div className="rep-login-wrap">
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, textAlign: "center", maxWidth: 320 }}>
        {children}
      </div>
    </div>
  );
}

const btnStyle: React.CSSProperties = {
  padding: "12px 20px",
  border: "1.5px solid rgba(255,255,255,0.25)",
  borderRadius: 14,
  background: "rgba(255,255,255,0.15)",
  backdropFilter: "blur(8px)",
  cursor: "pointer",
  fontSize: 14,
  fontWeight: 700,
  color: "#fff",
  fontFamily: "Montserrat, sans-serif",
};
