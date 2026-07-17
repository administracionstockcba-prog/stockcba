// src/components/auth/AuthGate.tsx
// Portón de autenticación reusable por cualquier área de la app.
//
//   <AuthGate>
//     {({ perfil, signOut }) => <MiArea perfil={perfil} onLogout={signOut} />}
//   </AuthGate>
//
// Para restringir por rol (ej: un área solo-superadmin):
//   <AuthGate rolesPermitidos={["superadmin"]}> … </AuthGate>
//
// El login es un MÓDULO APARTE (/login): si no hay sesión, AuthGate
// redirige ahí (con ?next=) en vez de renderizar el formulario. Si el
// rol no tiene acceso al área, redirige a la vista de su propio rol.
import { useEffect, type ReactNode } from "react";
import { useAuth, type Perfil } from "../../lib/useAuth";
import { RUTA_LOGIN, rutaParaRol, type Rol } from "../../lib/roles";

interface Props {
  /** Si se omite, basta con estar logueado y tener perfil. */
  rolesPermitidos?: Rol[];
  children: (ctx: { perfil: Perfil; signOut: () => Promise<void> }) => ReactNode;
}

function Pantalla({ children }: { children: ReactNode }) {
  return (
    <div className="rep-login-wrap">
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, textAlign: "center", maxWidth: 320 }}>
        {children}
      </div>
    </div>
  );
}

function Cargando({ texto = "Cargando…" }: { texto?: string }) {
  return (
    <Pantalla>
      <div className="rep-spinner" />
      <span style={{ color: "rgba(255,255,255,0.7)", fontSize: 14, fontWeight: 600 }}>{texto}</span>
    </Pantalla>
  );
}

export default function AuthGate({ rolesPermitidos, children }: Props) {
  const { loading, session, perfil, signOut } = useAuth();

  const rolDenegado = !!(perfil && rolesPermitidos && !rolesPermitidos.includes(perfil.rol));

  // Las navegaciones no pueden ocurrir durante el render.
  useEffect(() => {
    if (loading) return;

    // Sin sesión → al módulo de login, recordando a dónde quería ir.
    if (!session) {
      const next = window.location.pathname + window.location.search;
      window.location.replace(`${RUTA_LOGIN}?next=${encodeURIComponent(next)}`);
      return;
    }

    // Logueado pero su rol no entra a esta área → a la vista de su rol.
    if (rolDenegado && perfil) {
      window.location.replace(rutaParaRol(perfil.rol));
    }
  }, [loading, session, rolDenegado, perfil]);

  if (loading) return <Cargando />;

  // Redirigiendo al login.
  if (!session) return <Cargando texto="Redirigiendo…" />;

  // Logueado pero sin fila en `usuarios`: no se le asignó perfil/rol.
  if (!perfil) {
    return (
      <Pantalla>
        <p style={{ color: "#fff", fontSize: 15, fontWeight: 700 }}>Tu usuario no tiene un perfil asignado.</p>
        <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 13 }}>Pedile al administrador que cargue tu rol.</p>
        <button onClick={() => signOut()} style={btnStyle}>Cerrar sesión</button>
      </Pantalla>
    );
  }

  // Rol insuficiente para esta área → redirigiendo a su vista.
  if (rolDenegado) return <Cargando texto="Redirigiendo…" />;

  return <>{children({ perfil, signOut })}</>;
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
