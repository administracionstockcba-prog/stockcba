// src/components/ventas/VentasView.tsx
// ─────────────────────────────────────────────────────────────
//  VISTA "VENTAS" del dashboard (/dashboard).
//  Dos desplegables, Vendedor y Repartidor, que se van filtrando
//  entre sí (solo se ofrecen las combinaciones que realmente
//  existen en el padrón). Al completar los dos, muestra los
//  clientes que comparten.
// ─────────────────────────────────────────────────────────────
import { useEffect, useMemo, useState } from "react";
import { Field, Select } from "../clientes/campos";
import {
  repartidoresDisponibles,
  traerClientesCompartidos,
  traerCombosVendedorRepartidor,
  vendedoresDisponibles,
  type ClienteCompartido,
  type ComboVendedorRepartidor,
} from "../../lib/ventas";

export default function VentasView() {
  const [combos, setCombos] = useState<ComboVendedorRepartidor[]>([]);
  const [loadingCombos, setLoadingCombos] = useState(true);

  const [vendedor, setVendedor] = useState("");
  const [repartidor, setRepartidor] = useState("");

  const [clientes, setClientes] = useState<ClienteCompartido[]>([]);
  const [loadingClientes, setLoadingClientes] = useState(false);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    let activo = true;
    (async () => {
      const data = await traerCombosVendedorRepartidor();
      if (!activo) return;
      setCombos(data);
      setLoadingCombos(false);
    })();
    return () => {
      activo = false;
    };
  }, []);

  useEffect(() => {
    if (!vendedor || !repartidor) {
      setClientes([]);
      return;
    }
    let activo = true;
    setLoadingClientes(true);
    setError("");
    setQ("");
    (async () => {
      const data = await traerClientesCompartidos({ vendedor, repartidor });
      if (!activo) return;
      setClientes(data);
      setLoadingClientes(false);
    })();
    return () => {
      activo = false;
    };
  }, [vendedor, repartidor]);

  const opcionesVendedor = vendedoresDisponibles(combos, repartidor);
  const opcionesRepartidor = repartidoresDisponibles(combos, vendedor);

  function elegirVendedor(v: string) {
    setVendedor(v);
    if (v && repartidor && !repartidoresDisponibles(combos, v).includes(repartidor)) setRepartidor("");
  }

  function elegirRepartidor(r: string) {
    setRepartidor(r);
    if (r && vendedor && !vendedoresDisponibles(combos, r).includes(vendedor)) setVendedor("");
  }

  const listo = !!vendedor && !!repartidor;

  const filtrados = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return clientes;
    return clientes.filter((c) =>
      [c.razon_social, c.id_cliente, c.domicilio, c.localidad, c.recorrido]
        .filter(Boolean)
        .some((campo) => campo!.toLowerCase().includes(t))
    );
  }, [clientes, q]);

  return (
    <>
      <div className="content-head">
        <div>
          <h1 className="content-head__h">Ventas</h1>
          <p className="content-head__sub">Consultá qué clientes comparte un vendedor y un repartidor.</p>
        </div>
      </div>

      <div className="content-body">
        <div className="toolbar toolbar--rechazos">
          <Field label="Vendedor">
            <Select
              value={vendedor}
              onChange={elegirVendedor}
              placeholder={loadingCombos ? "Cargando…" : "Elegí un vendedor"}
              options={opcionesVendedor}
            />
          </Field>
          <Field label="Repartidor">
            <Select
              value={repartidor}
              onChange={elegirRepartidor}
              placeholder={loadingCombos ? "Cargando…" : "Elegí un repartidor"}
              options={opcionesRepartidor}
            />
          </Field>
        </div>

        {listo && !loadingClientes && !error && clientes.length > 0 && (
          <div className="toolbar">
            <label className="search">
              <span className="search__ico"><IconSearch /></span>
              <input
                type="search"
                placeholder="Buscar por razón social, código, domicilio, localidad, recorrido…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </label>
            <span className="count-pill">
              {filtrados.length} {filtrados.length === 1 ? "cliente" : "clientes"}
            </span>
          </div>
        )}

        {!listo && (
          <div className="empty">
            <p className="empty__big">Elegí un vendedor y un repartidor</p>
            <p>Vas a ver la lista de clientes que comparten entre los dos.</p>
          </div>
        )}

        {listo && loadingClientes && (
          <div className="skel-list" aria-hidden>
            <div className="skel" /><div className="skel" /><div className="skel" />
          </div>
        )}

        {listo && !loadingClientes && error && <div className="empty">{error}</div>}

        {listo && !loadingClientes && !error && clientes.length === 0 && (
          <div className="empty">
            <p className="empty__big">Sin clientes</p>
            <p>Este vendedor y repartidor no comparten clientes en el padrón.</p>
          </div>
        )}

        {listo && !loadingClientes && !error && clientes.length > 0 && filtrados.length === 0 && (
          <div className="empty">
            <p className="empty__big">Sin resultados</p>
            <p>Probá con otro término de búsqueda.</p>
          </div>
        )}

        {listo && !loadingClientes && !error && filtrados.length > 0 && (
          <>
            {/* MÓVIL: tarjetas */}
            <div className="cards">
              {filtrados.map((c) => (
                <article key={c.id_cliente} className="ccard">
                  <div className="ccard__top">
                    <div>
                      <div className="ccard__razon">{c.razon_social}</div>
                      <div className="ccard__meta">{c.localidad}</div>
                    </div>
                  </div>
                  <div className="ccard__rows">
                    <Cell k="Código" v={c.id_cliente} />
                    <Cell k="Domicilio" v={c.domicilio ?? "—"} />
                    <Cell k="Recorrido" v={c.recorrido ?? "—"} />
                  </div>
                </article>
              ))}
            </div>

            {/* ESCRITORIO: tabla */}
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Razón social</th>
                    <th>Domicilio</th>
                    <th>Localidad</th>
                    <th>Recorrido</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.map((c) => (
                    <tr key={c.id_cliente}>
                      <td>{c.id_cliente}</td>
                      <td className="t-razon">{c.razon_social}</td>
                      <td className="t-obs">{c.domicilio}</td>
                      <td>{c.localidad}</td>
                      <td>{c.recorrido}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </>
  );
}

function Cell({ k, v }: { k: string; v: string }) {
  return (
    <div className="ccard__row">
      <span className="ccard__k">{k}</span>
      <span className="ccard__v">{v}</span>
    </div>
  );
}

function IconSearch() {
  return <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>;
}
