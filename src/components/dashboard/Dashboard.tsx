// src/components/dashboard/Dashboard.tsx
// ─────────────────────────────────────────────────────────────
//  DASHBOARD UNIFICADO  (ruta /dashboard)
//  Un único sidebar con todos los módulos (Solicitudes: Altas/
//  Bajas/Modificaciones — Depósito: Rechazos — Vencimientos).
//  El sidebar siempre muestra todos los módulos; si el rol del
//  usuario no tiene acceso al módulo seleccionado, el contenido
//  se difumina con el cartel "No tienes acceso a esta información"
//  en vez de ocultarse.
// ─────────────────────────────────────────────────────────────
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { supabaseClient } from "../../lib/supabaseClient";
import type { Perfil } from "../../lib/useAuth";
import { CONDICIONES, CONDICION_LABEL, type Cliente, type Condicion } from "../../lib/clientes";
import { tieneAcceso, type Modulo } from "../../lib/permisos";
import SolicitudesView from "../clientes/SolicitudesView";
import RechazosView from "../rechazos/RechazosView";
import RechazoCargaForm from "../rechazos/RechazoCargaForm";
import ReportesView from "../rechazos/ReportesView";
import VencimientosView from "../vencimientos/VencimientosView";
import VentasView from "../ventas/VentasView";
import MapaView from "../ventas/MapaView";

interface Props {
  perfil: Perfil;
  signOut: () => Promise<void>;
}

type Seccion = Condicion | "RECHAZOS" | "RECHAZOS_CARGA" | "REPORTES" | "VENC_ABM" | "VENC_VER" | "VENTAS" | "VENTAS_MAPA";
type GrupoId = "ADMINISTRACION" | "DEPOSITO" | "VENTAS";

const SECCION_A_MODULO: Record<Seccion, Modulo> = {
  ALTA: "ALTA",
  BAJA: "BAJA",
  MODIFICACION: "MODIFICACION",
  RECHAZOS: "RECHAZOS",
  RECHAZOS_CARGA: "RECHAZOS",
  REPORTES: "RECHAZOS",
  VENC_ABM: "VENCIMIENTOS",
  VENC_VER: "VENCIMIENTOS",
  VENTAS: "VENTAS",
  VENTAS_MAPA: "VENTAS",
};

const TITULO_SECCION: Record<Seccion, string> = {
  ALTA: "Altas",
  BAJA: "Bajas",
  MODIFICACION: "Modificaciones",
  RECHAZOS: "Historial de rechazos",
  RECHAZOS_CARGA: "Cargar rechazo",
  REPORTES: "Reportes",
  VENC_ABM: "Cargar vencimientos",
  VENC_VER: "Lista de vencimientos",
  VENTAS: "Ventas",
  VENTAS_MAPA: "Mapa de clientes",
};

const ICONO_COND: Record<Condicion, ReactNode> = {
  ALTA: <IconPlus />,
  BAJA: <IconMinus />,
  MODIFICACION: <IconEdit />,
};

export default function Dashboard({ perfil, signOut }: Props) {
  const [seccion, setSeccion] = useState<Seccion>(() => {
    const guardado = sessionStorage.getItem("dashboard_seccion");
    return (guardado as Seccion) ?? "ALTA";
  });
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [grupoAbierto, setGrupoAbierto] = useState<GrupoId | null>(null);

  function cambiarSeccion(s: Seccion) {
    sessionStorage.setItem("dashboard_seccion", s);
    setSeccion(s);
    setMenuAbierto(false);
  }

  function alternarGrupo(g: GrupoId) {
    setGrupoAbierto((prev) => (prev === g ? null : g));
  }

  // La lista de clientes solo hace falta para las secciones de Solicitudes,
  // y solo si el rol tiene acceso a al menos una de ellas.
  const accedeSolicitudes = CONDICIONES.some((c) => tieneAcceso(perfil.rol, c));
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loadingClientes, setLoadingClientes] = useState(accedeSolicitudes);
  const [errorClientes, setErrorClientes] = useState("");

  useEffect(() => {
    if (!accedeSolicitudes) return;
    let activo = true;
    (async () => {
      const { data, error: err } = await supabaseClient
        .from("clientes")
        .select("*")
        .order("created_at", { ascending: false });
      if (!activo) return;
      if (err) {
        console.error("Error al traer clientes:", err.message, err);
        setErrorClientes("No se pudieron cargar los clientes.");
      } else {
        setClientes((data as Cliente[]) ?? []);
      }
      setLoadingClientes(false);
    })();
    return () => {
      activo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accedeSolicitudes]);

  const conteos = useMemo(() => {
    const c: Record<Condicion, number> = { ALTA: 0, BAJA: 0, MODIFICACION: 0 };
    for (const cl of clientes) if (c[cl.condicion] !== undefined) c[cl.condicion]++;
    return c;
  }, [clientes]);

  const accesoSeccionActual = tieneAcceso(perfil.rol, SECCION_A_MODULO[seccion]);

  return (
    <div className="dash">
      {/* Fondo oscuro al abrir el menú en móvil */}
      <div className="side-backdrop" data-open={menuAbierto} onClick={() => setMenuAbierto(false)} />

      {/* Sidebar (drawer en móvil, fija en escritorio) */}
      <aside className="side" data-open={menuAbierto}>
        <div className="side__brand">
          <img src="/img/stock_logo.png" alt="" className="side__logo" />
          <div className="side__brandtxt">
            Stock
            <span>Administración</span>
          </div>
          <button className="side__close" onClick={() => setMenuAbierto(false)} aria-label="Cerrar menú">
            <IconClose />
          </button>
        </div>

        <button
          type="button"
          className="nav-group__head"
          aria-expanded={grupoAbierto === "ADMINISTRACION"}
          onClick={() => alternarGrupo("ADMINISTRACION")}
        >
          Administración
          <span className={`nav-group__chev${grupoAbierto === "ADMINISTRACION" ? " nav-group__chev--open" : ""}`}><IconChevron /></span>
        </button>
        {grupoAbierto === "ADMINISTRACION" && (
          <div className="nav-group__items">
            {CONDICIONES.map((c) => (
              <button
                key={c}
                className="nav-item"
                aria-current={seccion === c}
                onClick={() => cambiarSeccion(c)}
              >
                <span className="nav-item__ico">{ICONO_COND[c]}</span>
                <span className="nav-item__txt">{CONDICION_LABEL[c]}s</span>
                {tieneAcceso(perfil.rol, c) && <span className="nav-item__count">{conteos[c]}</span>}
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          className="nav-group__head"
          aria-expanded={grupoAbierto === "DEPOSITO"}
          onClick={() => alternarGrupo("DEPOSITO")}
        >
          Depósito
          <span className={`nav-group__chev${grupoAbierto === "DEPOSITO" ? " nav-group__chev--open" : ""}`}><IconChevron /></span>
        </button>
        {grupoAbierto === "DEPOSITO" && (
          <div className="nav-group__items">
            <button className="nav-item" aria-current={seccion === "RECHAZOS_CARGA"} onClick={() => cambiarSeccion("RECHAZOS_CARGA")}>
              <span className="nav-item__ico"><IconPlus /></span>
              <span className="nav-item__txt">Cargar rechazos</span>
            </button>
            <button className="nav-item" aria-current={seccion === "RECHAZOS"} onClick={() => cambiarSeccion("RECHAZOS")}>
              <span className="nav-item__ico"><IconAlert /></span>
              <span className="nav-item__txt">Historial de rechazos</span>
            </button>
            <button className="nav-item" aria-current={seccion === "REPORTES"} onClick={() => cambiarSeccion("REPORTES")}>
              <span className="nav-item__ico"><IconGrid /></span>
              <span className="nav-item__txt">Reportes</span>
            </button>
            <button className="nav-item" aria-current={seccion === "VENC_ABM"} onClick={() => cambiarSeccion("VENC_ABM")}>
              <span className="nav-item__ico"><IconEdit /></span>
              <span className="nav-item__txt">Cargar vencimientos</span>
            </button>
            <button className="nav-item" aria-current={seccion === "VENC_VER"} onClick={() => cambiarSeccion("VENC_VER")}>
              <span className="nav-item__ico"><IconCalendar /></span>
              <span className="nav-item__txt">Lista de vencimientos</span>
            </button>
          </div>
        )}

        <button
          type="button"
          className="nav-group__head"
          aria-expanded={grupoAbierto === "VENTAS"}
          onClick={() => alternarGrupo("VENTAS")}
        >
          Ventas
          <span className={`nav-group__chev${grupoAbierto === "VENTAS" ? " nav-group__chev--open" : ""}`}><IconChevron /></span>
        </button>
        {grupoAbierto === "VENTAS" && (
          <div className="nav-group__items">
            <button className="nav-item" aria-current={seccion === "VENTAS"} onClick={() => cambiarSeccion("VENTAS")}>
              <span className="nav-item__ico"><IconGrid /></span>
              <span className="nav-item__txt">Vendedor / Repartidor</span>
            </button>
            <button className="nav-item" aria-current={seccion === "VENTAS_MAPA"} onClick={() => cambiarSeccion("VENTAS_MAPA")}>
              <span className="nav-item__ico"><IconMapPin /></span>
              <span className="nav-item__txt">Mapa de clientes</span>
            </button>
          </div>
        )}

        <div className="side__spacer" />
        <div className="side__foot">
          <a className="nav-item" href="/altacliente">
            <span className="nav-item__ico"><IconPlus /></span>
            <span className="nav-item__txt">Nueva solicitud</span>
          </a>
          <button className="nav-item" onClick={() => signOut()}>
            <span className="nav-item__ico"><IconLogout /></span>
            <span className="nav-item__txt">Cerrar sesión</span>
          </button>
        </div>
      </aside>

      {/* Contenido */}
      <div className="main">
        {/* App bar (móvil) */}
        <header className="appbar">
          <button className="appbar__menu" onClick={() => setMenuAbierto(true)} aria-label="Abrir menú">
            <IconMenu />
          </button>
          <div className="appbar__brand">
            <img src="/img/stock_logo.png" alt="" className="appbar__logo" />
            <span className="appbar__title">{TITULO_SECCION[seccion]}</span>
          </div>
          <div className="appbar__actions">
            <button className="appbar__logout" onClick={() => signOut()}>Salir</button>
          </div>
        </header>

        {!accesoSeccionActual ? (
          <ModuloBloqueado />
        ) : seccion === "RECHAZOS" ? (
          <RechazosView />
        ) : seccion === "RECHAZOS_CARGA" ? (
          <RechazoCargaForm embebido />
        ) : seccion === "REPORTES" ? (
          <ReportesView />
        ) : seccion === "VENC_ABM" || seccion === "VENC_VER" ? (
          <VencimientosView vista={seccion === "VENC_ABM" ? "ABM" : "VER"} />
        ) : seccion === "VENTAS" ? (
          <VentasView />
        ) : seccion === "VENTAS_MAPA" ? (
          <MapaView />
        ) : (
          <SolicitudesView
            perfil={perfil}
            cond={seccion}
            clientes={clientes}
            loading={loadingClientes}
            error={errorClientes}
          />
        )}
      </div>
    </div>
  );
}

/** Placeholder difuminado para módulos sin acceso. */
function ModuloBloqueado() {
  return (
    <div className="content-body">
      <div className="modulo-bloqueado">
        <div className="modulo-bloqueado__fondo" aria-hidden>
          <div className="skel-list">
            <div className="skel" /><div className="skel" /><div className="skel" />
          </div>
        </div>
        <div className="modulo-bloqueado__aviso">
          <span className="modulo-bloqueado__ico"><IconLock /></span>
          <p>No tienes acceso a esta información</p>
        </div>
      </div>
    </div>
  );
}

/* ── Íconos (stroke, 18px) ── */
function IconPlus() {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>;
}
function IconMinus() {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M5 12h14" /></svg>;
}
function IconEdit() {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>;
}
function IconLogout() {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5M21 12H9" /></svg>;
}
function IconAlert() {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" /><path d="M12 9v4M12 17h.01" /></svg>;
}
function IconCalendar() {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>;
}
function IconMenu() {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>;
}
function IconClose() {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>;
}
function IconGrid() {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>;
}
function IconMapPin() {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>;
}
function IconChevron() {
  return <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>;
}
function IconLock() {
  return <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>;
}
