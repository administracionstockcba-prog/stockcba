// src/components/mayorista/HeaderMayorista.tsx
import { useState } from "react";

interface Props {
  usuario?: string;
  /** Rol del usuario logueado; superadmin ve el acceso al dashboard de clientes. */
  rol?: string;
  onLogout?: () => void;
  seccion: string;
  onSeccion: (s: string) => void;
}

export default function HeaderMayorista({ usuario, rol, onLogout, seccion, onSeccion }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);

  function ir(s: string) {
    onSeccion(s);
    setMenuOpen(false);
  }

  return (
    <>
      <header className="may-header">
        <div className="may-header__inner">
          <span className="may-header__title">Portal Mayorista</span>
          <img src="/img/stock_logo.png" alt="Stock Distribuciones" className="may-header__logo-img" />
          <button
            className={`may-header__burger${menuOpen ? " may-header__burger--open" : ""}`}
            onClick={() => setMenuOpen(o => !o)}
            aria-label="Menú"
          >
            <span /><span /><span />
          </button>
        </div>
      </header>

      {/* Menú desplegable */}
      {menuOpen && (
        <div className="may-menu">
          <div className="may-menu__backdrop" onClick={() => setMenuOpen(false)} />
          <div className="may-menu__panel">
            {usuario && <div className="may-menu__user">{usuario}</div>}

            <button
              className={`may-menu__item${seccion === "presupuesto" ? " may-menu__item--active" : ""}`}
              onClick={() => ir("presupuesto")}
            >
              <span className="may-menu__item-icon">📋</span>
              Presupuesto
            </button>
            <button
              className={`may-menu__item${seccion === "uxb" ? " may-menu__item--active" : ""}`}
              onClick={() => ir("uxb")}
            >
              <span className="may-menu__item-icon">🔢</span>
              Consultar UxB
            </button>
            <button
              className={`may-menu__item${seccion === "imagenes" ? " may-menu__item--active" : ""}`}
              onClick={() => ir("imagenes")}
            >
              <span className="may-menu__item-icon">🖼️</span>
              Ver Imágenes de prod
            </button>
            <button
              className={`may-menu__item${seccion === "mapa" ? " may-menu__item--active" : ""}`}
              onClick={() => ir("mapa")}
            >
              <span className="may-menu__item-icon">📍</span>
              Mapa de visitas
            </button>
            <button
              className={`may-menu__item${seccion === "lista" ? " may-menu__item--active" : ""}`}
              onClick={() => ir("lista")}
            >
              <span className="may-menu__item-icon">📥</span>
              Lista de Precios
            </button>

            <div className="may-menu__divider" />

            {rol === "superadmin" && (
              <a className="may-menu__item" href="/dashboard">
                <span className="may-menu__item-icon">👥</span>
                Dashboard Clientes
              </a>
            )}

            <button className="may-menu__item may-menu__item--logout" onClick={() => { onLogout?.(); setMenuOpen(false); }}>
              <span className="may-menu__item-icon">🚪</span>
              Salir
            </button>
          </div>
        </div>
      )}
    </>
  );
}
