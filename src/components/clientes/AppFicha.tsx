// src/components/clientes/AppFicha.tsx
// Entry de la ficha del cliente. Gatea por rol (AuthGate) y monta la
// ficha. Acceden superadmin y administracion. El render-prop de
// AuthGate vive en React.
import AuthGate from "../auth/AuthGate";
import FichaCliente from "./FichaCliente";

export default function AppFicha() {
  return (
    <AuthGate rolesPermitidos={["superadmin", "administracion"]}>
      {() => <FichaCliente />}
    </AuthGate>
  );
}
