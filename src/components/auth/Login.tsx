// src/components/auth/Login.tsx
// Formulario de login general: usuario + contraseña.
//
// El usuario escribe solo su nombre (ej: "juan"). Internamente se convierte
// a un email <usuario>@stock.local para Supabase Auth. Esos usuarios se crean
// manualmente en Supabase (ver src/lib/useAuth.ts).
import { useState } from "react";
import { supabaseClient } from "../../lib/supabaseClient";

const LOGIN_DOMAIN = "stock.local";

function usuarioToEmail(usuario: string) {
  const limpio = usuario.trim().toLowerCase();
  // Si pegan un email completo, lo respetamos tal cual.
  return limpio.includes("@") ? limpio : `${limpio}@${LOGIN_DOMAIN}`;
}

export default function Login({ titulo = "Acceso" }: { titulo?: string }) {
  const [usuario, setUsuario]   = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");

  async function handleSubmit(e: React.SyntheticEvent) {
    e.preventDefault();
    if (!usuario.trim() || !password) {
      setError("Completá usuario y contraseña.");
      return;
    }
    setLoading(true);
    setError("");

    const { error } = await supabaseClient.auth.signInWithPassword({
      email: usuarioToEmail(usuario),
      password,
    });

    if (error) {
      console.error("Supabase login error:", error.message, error);
      setError("Usuario o contraseña incorrectos.");
      setLoading(false);
    }
    // Si fue exitoso, useAuth (onAuthStateChange) actualiza la sesión.
  }

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "13px 16px",
    border: "1.5px solid rgba(255,255,255,0.25)",
    borderRadius: 14,
    background: "rgba(255,255,255,0.15)",
    backdropFilter: "blur(8px)",
    fontSize: 15,
    fontWeight: 600,
    color: "#fff",
    fontFamily: "Montserrat, sans-serif",
    outline: "none",
    boxSizing: "border-box",
  };

  return (
    <div className="rep-login-wrap">
      <div className="rep-login-card" style={{ paddingTop: 32, paddingBottom: 32 }}>
        <img
          src="/img/stock_logo.png"
          alt="Stock Distribuciones"
          className="rep-login-card__logo"
          style={{ height: 180, marginBottom: 8 }}
        />
        <p className="rep-login-card__title" style={{ marginBottom: 20 }}>{titulo}</p>

        {error && (
          <p style={{ color: "#fca5a5", fontSize: 13, fontWeight: 600, marginBottom: 16 }}>
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <input
            type="text"
            placeholder="Usuario"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            disabled={loading}
            style={inputStyle}
          />
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            disabled={loading}
            style={inputStyle}
          />
          <button
            type="submit"
            disabled={loading}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "100%",
              padding: "14px 20px",
              marginTop: 4,
              border: "1.5px solid rgba(255,255,255,0.25)",
              borderRadius: 14,
              background: "rgba(255,255,255,0.15)",
              backdropFilter: "blur(8px)",
              cursor: loading ? "not-allowed" : "pointer",
              fontSize: 15,
              fontWeight: 700,
              color: "#fff",
              fontFamily: "Montserrat, sans-serif",
              transition: "background .2s, border-color .2s",
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? "Ingresando…" : "Iniciar sesión"}
          </button>
        </form>
      </div>
    </div>
  );
}
