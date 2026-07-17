// src/lib/roles.ts
// ─────────────────────────────────────────────────────────────
//  ROLES Y RUTEO POR ROL
//  El login es un módulo aparte (no pertenece a "mayorista"). Tras
//  autenticar, cada rol aterriza en la vista que le corresponde.
//
//  Roles:
//    - superadmin    → acceso total (dashboard + portal mayorista).
//    - administracion → dashboard, solo módulos de Solicitudes (Altas/Bajas/Modificaciones).
//    - deposito      → dashboard, solo Rechazos y Vencimientos.
//    - mayorista     → solo el portal mayorista.
//
//  El detalle de qué módulos ve cada rol dentro de /dashboard vive en
//  src/lib/permisos.ts.
//
//  Para sumar un área nueva en el futuro:
//    1) Agregá el rol al array ROLES.
//    2) Mapealo a su ruta "home" en RUTA_POR_ROL.
//    3) Protegé la página con <AuthGate rolesPermitidos={[...]}>.
// ─────────────────────────────────────────────────────────────

export const ROLES = ["superadmin", "administracion", "deposito", "mayorista"] as const;
export type Rol = (typeof ROLES)[number];

/** Ruta del módulo de login (única para toda la app). */
export const RUTA_LOGIN = "/login";

/**
 * Vista "home" de cada rol: a dónde se redirige al iniciar sesión.
 *   - superadmin    → portal mayorista (tiene acceso a todo; entra acá por defecto).
 *   - administracion → dashboard.
 *   - deposito      → dashboard.
 *   - mayorista     → portal mayorista.
 */
export const RUTA_POR_ROL: Record<Rol, string> = {
  superadmin: "/mayorista",
  administracion: "/dashboard",
  deposito: "/dashboard",
  mayorista: "/mayorista",
};

/** Ruta destino para un rol. Si no está mapeado, vuelve al login. */
export function rutaParaRol(rol: Rol): string {
  return RUTA_POR_ROL[rol] ?? RUTA_LOGIN;
}
