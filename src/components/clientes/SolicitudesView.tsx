// src/components/clientes/SolicitudesView.tsx
// ─────────────────────────────────────────────────────────────
//  VISTA "SOLICITUDES" del dashboard unificado (/dashboard).
//  Lista clientes por condición (Altas / Bajas / Modificaciones).
//  Tabla en escritorio, tarjetas en móvil. Cada registro abre su
//  ficha completa. Extraído de DashboardClientes. Los datos (lista
//  de clientes) los trae y filtra el Dashboard padre, para poder
//  mostrar los contadores en el sidebar.
// ─────────────────────────────────────────────────────────────
import { useMemo, useState } from "react";
import type { Perfil } from "../../lib/useAuth";
import {
  CONDICION_LABEL,
  fmtFechaHora,
  val,
  type Cliente,
  type Condicion,
} from "../../lib/clientes";

interface Props {
  perfil: Perfil;
  cond: Condicion;
  clientes: Cliente[];
  loading: boolean;
  error: string;
}

function irAFicha(id: string) {
  window.location.href = `/clientes/ficha?id=${encodeURIComponent(id)}`;
}

export default function SolicitudesView({ perfil, cond, clientes, loading, error }: Props) {
  const [q, setQ] = useState("");

  const totalCond = useMemo(() => clientes.filter((c) => c.condicion === cond).length, [clientes, cond]);

  const filtrados = useMemo(() => {
    const t = q.trim().toLowerCase();
    return clientes.filter((c) => {
      if (c.condicion !== cond) return false;
      if (!t) return true;
      return [c.razon_social, c.codigo, c.cuit, c.localidad, c.vendedor, c.contacto]
        .filter(Boolean)
        .some((campo) => campo!.toLowerCase().includes(t));
    });
  }, [clientes, cond, q]);

  return (
    <>
      {/* Header de contenido (escritorio) */}
      <div className="content-head">
        <div>
          <h1 className="content-head__h">{CONDICION_LABEL[cond]}s de clientes</h1>
          <p className="content-head__sub">Hola, {perfil.usuario}. Gestioná las solicitudes del equipo.</p>
        </div>
      </div>

      <div className="content-body">
        <div className="toolbar">
          <label className="search">
            <span className="search__ico"><IconSearch /></span>
            <input
              type="search"
              placeholder="Buscar por razón social, código, CUIT, localidad, vendedor…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
          {!error && clientes.length > 0 && (
            <span className="count-pill">
              {filtrados.length} {filtrados.length === 1 ? "registro" : "registros"}
            </span>
          )}
        </div>

        {loading && clientes.length === 0 && (
          <div className="skel-list" aria-hidden>
            <div className="skel" /><div className="skel" /><div className="skel" />
          </div>
        )}

        {!loading && error && <div className="empty">{error}</div>}

        {!loading && !error && filtrados.length === 0 && (
          <div className="empty">
            <p className="empty__big">
              {totalCond === 0
                ? `No hay ${CONDICION_LABEL[cond].toLowerCase()}s todavía`
                : "Sin resultados"}
            </p>
            <p>
              {totalCond === 0
                ? "Las solicitudes cargadas desde el formulario aparecerán acá."
                : "Probá con otro término de búsqueda."}
            </p>
          </div>
        )}

        {!loading && !error && filtrados.length > 0 && (
          <>
            {/* MÓVIL: tarjetas */}
            <div className="cards">
              {filtrados.map((c) => (
                <article key={c.id} className={`ccard${c.ok ? " ccard--ok" : ""}`}>
                  <div className="ccard__top">
                    <div>
                      <div className="ccard__razon">{c.razon_social}</div>
                      <div className="ccard__meta">{fmtFechaHora(c.created_at)}</div>
                    </div>
                    <span className={`badge badge--${c.condicion}`}>{CONDICION_LABEL[c.condicion]}</span>
                  </div>
                  <div className="ccard__rows">
                    {cond === "ALTA" && (
                      <>
                        <Cell k="Vendedor" v={c.vendedor} />
                        <Cell k="Localidad" v={c.localidad} />
                        <Cell k="CUIT" v={c.cuit} />
                        <Cell k="Día de venta" v={c.dia_venta} />
                        <Cell k="Cambio razón social" v={c.cambio_razon_social ? "Sí" : "No"} />
                      </>
                    )}
                    {cond === "MODIFICACION" && (
                      <>
                        <Cell k="Código" v={c.codigo} />
                        <Cell k="Modificación" v={c.observaciones} />
                      </>
                    )}
                    {cond === "BAJA" && (
                      <>
                        <Cell k="Código" v={c.codigo} />
                        <Cell k="Motivo" v={c.observaciones} />
                        <Cell k="Cambio razón social" v={c.cambio_razon_social ? "Sí" : "No"} />
                      </>
                    )}
                  </div>
                  <button className="ccard__more" onClick={() => irAFicha(c.id)}>
                    Ver más info <IconArrow />
                  </button>
                </article>
              ))}
            </div>

            {/* ESCRITORIO: tabla */}
            <div className="table-wrap">
              <table className="table">
                {cond === "ALTA" && (
                  <>
                    <thead>
                      <tr>
                        <th>Razón social</th>
                        <th>Código</th>
                        <th>CUIT</th>
                        <th>Localidad</th>
                        <th>Día de venta</th>
                        <th>Vendedor</th>
                        <th>Cambio razón social</th>
                        <th>Fecha / hora</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtrados.map((c) => (
                        <tr key={c.id} className={c.ok ? "tr--ok" : ""}>
                          <td>
                            <div className="t-razon">{c.razon_social}</div>
                            <div className="t-sub">{val(c.condicion_impositiva)}</div>
                          </td>
                          <td>{val(c.codigo)}</td>
                          <td>{val(c.cuit)}</td>
                          <td>{val(c.localidad)}</td>
                          <td>{val(c.dia_venta)}</td>
                          <td>{val(c.vendedor)}</td>
                          <td>{c.cambio_razon_social ? "Sí" : "No"}</td>
                          <td>{fmtFechaHora(c.created_at)}</td>
                          <td style={{ textAlign: "right" }}>
                            <button className="t-more" onClick={() => irAFicha(c.id)}>
                              Ver más <IconArrow />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </>
                )}
                {cond === "MODIFICACION" && (
                  <>
                    <thead>
                      <tr>
                        <th>Código</th>
                        <th>Razón social</th>
                        <th>Modificación</th>
                        <th>Fecha / hora</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtrados.map((c) => (
                        <tr key={c.id} className={c.ok ? "tr--ok" : ""}>
                          <td>{val(c.codigo)}</td>
                          <td>{c.razon_social}</td>
                          <td className="t-obs">{val(c.observaciones)}</td>
                          <td>{fmtFechaHora(c.created_at)}</td>
                          <td style={{ textAlign: "right" }}>
                            <button className="t-more" onClick={() => irAFicha(c.id)}>
                              Ver más <IconArrow />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </>
                )}
                {cond === "BAJA" && (
                  <>
                    <thead>
                      <tr>
                        <th>Código</th>
                        <th>Razón social</th>
                        <th>Motivo</th>
                        <th>Cambio razón social</th>
                        <th>Fecha / hora</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtrados.map((c) => (
                        <tr key={c.id} className={c.ok ? "tr--ok" : ""}>
                          <td>{val(c.codigo)}</td>
                          <td>{c.razon_social}</td>
                          <td className="t-obs">{val(c.observaciones)}</td>
                          <td>{c.cambio_razon_social ? "Sí" : "No"}</td>
                          <td>{fmtFechaHora(c.created_at)}</td>
                          <td style={{ textAlign: "right" }}>
                            <button className="t-more" onClick={() => irAFicha(c.id)}>
                              Ver más <IconArrow />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </>
                )}
              </table>
            </div>
          </>
        )}
      </div>
    </>
  );
}

function Cell({ k, v: value }: { k: string; v: string | null }) {
  return (
    <div className="ccard__row">
      <span className="ccard__k">{k}</span>
      <span className="ccard__v">{val(value)}</span>
    </div>
  );
}

function IconSearch() {
  return <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>;
}
function IconArrow() {
  return <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
}
