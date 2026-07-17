// src/components/dashboard/AppDashboard.tsx
// Entry del dashboard unificado. Gatea por rol (AuthGate) y monta
// el dashboard. Acceden superadmin, administracion y deposito; qué
// módulos ve cada uno dentro del dashboard lo decide src/lib/permisos.ts.
import AuthGate from "../auth/AuthGate";
import Dashboard from "./Dashboard";

export default function AppDashboard() {
  return (
    <AuthGate rolesPermitidos={["superadmin", "administracion", "deposito"]}>
      {({ perfil, signOut }) => <Dashboard perfil={perfil} signOut={signOut} />}
    </AuthGate>
  );
}
