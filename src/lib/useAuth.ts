// src/lib/useAuth.ts
// Hook central de autenticación con roles.
//
//  - Lee la sesión de Supabase (login por usuario/contraseña).
//  - Trae el perfil (usuario + rol) de la tabla public.usuarios.
//
// Los usuarios se crean manualmente en Supabase:
//   1) Authentication → Users → Add user  →  email = <usuario>@stock.local
//   2) Insertar una fila en la tabla `usuarios` con su id, usuario y rol.
import { useEffect, useRef, useState } from "react";
import { supabaseClient } from "./supabaseClient";
import type { Session } from "@supabase/supabase-js";
import type { Rol } from "./roles";

export type { Rol };

export interface Perfil {
  usuario: string;
  rol: Rol;
}

export interface AuthState {
  loading: boolean;
  session: Session | null;
  /** Perfil con el rol. `null` si está logueado pero no tiene fila en `usuarios`. */
  perfil: Perfil | null;
  signOut: () => Promise<void>;
}

export function useAuth(): AuthState {
  const [session, setSession] = useState<Session | null>(null);
  const [perfil, setPerfil]   = useState<Perfil | null>(null);
  const [loading, setLoading] = useState(true);

  // Id del usuario para el que ya se cargó `perfil`. Permite distinguir un
  // login genuino (usuario nuevo, hay que buscar su perfil) de un SIGNED_IN
  // repetido para el mismo usuario (ej. al volver a la pestaña), que no debe
  // volver a disparar loading/fetch.
  const perfilCargadoParaRef = useRef<string | null>(null);

  useEffect(() => {
    let activo = true;

    async function cargarPerfil(s: Session | null) {
      if (!s) {
        if (activo) setPerfil(null);
        perfilCargadoParaRef.current = null;
        return;
      }
      const { data, error } = await supabaseClient
        .from("usuarios")
        .select("usuario, rol")
        .eq("id", s.user.id)
        .single();
      if (error) {
        console.error("Error al traer el perfil de usuarios:", error.message, error);
      }
      if (activo) setPerfil((data as Perfil | null) ?? null);
      perfilCargadoParaRef.current = s.user.id;
    }

    supabaseClient.auth.getSession().then(async ({ data }) => {
      if (!activo) return;
      setSession(data.session);
      await cargarPerfil(data.session);
      if (activo) setLoading(false);
    });

    const { data: { subscription } } = supabaseClient.auth.onAuthStateChange(
      async (event, s) => {
        if (!activo) return;
        // Solo reaccionamos a login/logout reales.
        // TOKEN_REFRESHED y SIGNED_IN recurrentes para el MISMO usuario
        // (ej. al volver a la pestaña) no deben causar loading ni redirect —
        // la sesión ya está activa y el perfil ya está cargado. Pero un
        // SIGNED_IN de un usuario nuevo (login recién hecho) sí necesita
        // cargar su perfil por primera vez.
        if (event === "SIGNED_OUT") {
          setSession(null);
          setPerfil(null);
          perfilCargadoParaRef.current = null;
          return;
        }
        if ((event === "SIGNED_IN" || event === "TOKEN_REFRESHED") && perfilCargadoParaRef.current === (s?.user.id ?? null)) {
          setSession(s);
          return;
        }
        setLoading(true);
        setSession(s);
        await cargarPerfil(s);
        if (activo) setLoading(false);
      }
    );

    return () => {
      activo = false;
      subscription.unsubscribe();
    };
  }, []);

  async function signOut() {
    await supabaseClient.auth.signOut();
  }

  return { loading, session, perfil, signOut };
}
