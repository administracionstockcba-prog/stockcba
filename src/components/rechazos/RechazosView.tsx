// src/components/rechazos/RechazosView.tsx
// ─────────────────────────────────────────────────────────────
//  VISTA "RECHAZOS" del dashboard de clientes (/clientes).
//  Lista los rechazos cargados por depósito (/rechazoscarga) con
//  filtros por vendedor, repartidor, categoría y fecha.
// ─────────────────────────────────────────────────────────────
import { useEffect, useMemo, useState } from "react";
import { supabaseClient } from "../../lib/supabaseClient";
import { fmtFechaHora } from "../../lib/clientes";
import {
  CATEGORIAS_RECHAZO,
  REPARTIDORES,
  VENDEDORES_RECHAZO,
  fmtImporte,
  type Rechazo,
} from "../../lib/rechazos";
import ReportesRechazos from "./ReportesRechazos";

export default function RechazosView() {
  const [rechazos, setRechazos] = useState<Rechazo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [verReportes, setVerReportes] = useState(false);

  const [vendedor, setVendedor] = useState("");
  const [repartidor, setRepartidor] = useState("");
  const [categoria, setCategoria] = useState("");
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");

  useEffect(() => {
    let activo = true;
    (async () => {
      const { data, error: err } = await supabaseClient
        .from("rechazos")
        .select("*")
        .order("created_at", { ascending: false });
      if (!activo) return;
      if (err) {
        console.error("Error al traer rechazos:", err.message, err);
        setError("No se pudieron cargar los rechazos.");
      } else {
        setRechazos((data as Rechazo[]) ?? []);
      }
      setLoading(false);
    })();
    return () => {
      activo = false;
    };
  }, []);

  const filtrados = useMemo(() => {
    return rechazos.filter((r) => {
      if (vendedor && r.vendedor !== vendedor) return false;
      if (repartidor && r.repartidor !== repartidor) return false;
      if (categoria && r.categoria !== categoria) return false;
      const fecha = r.created_at.slice(0, 10);
      if (desde && fecha < desde) return false;
      if (hasta && fecha > hasta) return false;
      return true;
    });
  }, [rechazos, vendedor, repartidor, categoria, desde, hasta]);

  const hayFiltros = !!(vendedor || repartidor || categoria || desde || hasta);

  function limpiarFiltros() {
    setVendedor("");
    setRepartidor("");
    setCategoria("");
    setDesde("");
    setHasta("");
  }

  const [eliminandoId, setEliminandoId] = useState<string | null>(null);

  async function eliminarRechazo(r: Rechazo) {
    const ok = window.confirm(`¿Eliminar el rechazo de "${r.razon_social}"? Esta acción no se puede deshacer.`);
    if (!ok) return;

    setEliminandoId(r.id);
    const { error: errDb } = await supabaseClient.from("rechazos").delete().eq("id", r.id);
    setEliminandoId(null);

    if (errDb) {
      console.error("Error al eliminar rechazo:", errDb.message, errDb);
      window.alert("No se pudo eliminar. Intentá de nuevo.");
      return;
    }
    setRechazos((prev) => prev.filter((x) => x.id !== r.id));
  }

  return (
    <>
      <div className="content-head">
        <div>
          <h1 className="content-head__h">Rechazos</h1>
          <p className="content-head__sub">Rechazos cargados por depósito.</p>
        </div>
      </div>

      <div className="content-body">
        <div className="toolbar toolbar--rechazos">
          <select className="field-select" value={vendedor} onChange={(e) => setVendedor(e.target.value)}>
            <option value="">Vendedor: todos</option>
            {VENDEDORES_RECHAZO.map((v) => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>
          <select className="field-select" value={repartidor} onChange={(e) => setRepartidor(e.target.value)}>
            <option value="">Repartidor: todos</option>
            {REPARTIDORES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          <select className="field-select" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            <option value="">Categoría: todas</option>
            {CATEGORIAS_RECHAZO.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input
            type="date"
            className="field-input"
            aria-label="Desde"
            value={desde}
            onChange={(e) => setDesde(e.target.value)}
          />
          <input
            type="date"
            className="field-input"
            aria-label="Hasta"
            value={hasta}
            onChange={(e) => setHasta(e.target.value)}
          />
          {hayFiltros && (
            <button type="button" className="btn btn--ghost btn--md" onClick={limpiarFiltros}>
              Limpiar filtros
            </button>
          )}
          {!error && rechazos.length > 0 && (
            <>
              <span className="count-pill">
                {filtrados.length} {filtrados.length === 1 ? "registro" : "registros"}
              </span>
              <button type="button" className="btn btn--primary btn--md" onClick={() => setVerReportes(true)}>
                Ver reportes
              </button>
            </>
          )}
        </div>

        {verReportes && (
          <ReportesRechazos rechazos={filtrados} onClose={() => setVerReportes(false)} />
        )}

        {loading && rechazos.length === 0 && (
          <div className="skel-list" aria-hidden>
            <div className="skel" /><div className="skel" /><div className="skel" />
          </div>
        )}

        {!loading && error && <div className="empty">{error}</div>}

        {!loading && !error && filtrados.length === 0 && (
          <div className="empty">
            <p className="empty__big">
              {rechazos.length === 0 ? "No hay rechazos todavía" : "Sin resultados"}
            </p>
            <p>
              {rechazos.length === 0
                ? "Los rechazos cargados desde depósito aparecerán acá."
                : "Probá con otros filtros."}
            </p>
          </div>
        )}

        {!loading && !error && filtrados.length > 0 && (
          <>
            {/* MÓVIL: tarjetas */}
            <div className="cards">
              {filtrados.map((r) => (
                <article key={r.id} className="ccard">
                  <div className="ccard__top">
                    <div>
                      <div className="ccard__razon">{r.razon_social}</div>
                      <div className="ccard__meta">{fmtFechaHora(r.created_at)}</div>
                    </div>
                    <span className="badge badge--rechazo">{r.categoria}</span>
                  </div>
                  <div className="ccard__rows">
                    <Cell k="Código" v={r.codigo_cliente} />
                    <Cell k="Importe" v={fmtImporte(r.importe)} />
                    <Cell k="Motivo" v={r.motivo} />
                    <Cell k="Repartidor" v={r.repartidor} />
                    <Cell k="Vendedor" v={r.vendedor} />
                  </div>
                  <button
                    type="button"
                    className="ccard__more ccard__more--danger"
                    disabled={eliminandoId === r.id}
                    onClick={() => eliminarRechazo(r)}
                  >
                    {eliminandoId === r.id ? "Eliminando…" : "Eliminar"}
                  </button>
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
                    <th>Importe</th>
                    <th>Motivo</th>
                    <th>Categoría</th>
                    <th>Repartidor</th>
                    <th>Vendedor</th>
                    <th>Fecha / hora</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.map((r) => (
                    <tr key={r.id}>
                      <td>{r.codigo_cliente}</td>
                      <td className="t-razon">{r.razon_social}</td>
                      <td>{fmtImporte(r.importe)}</td>
                      <td className="t-obs">{r.motivo}</td>
                      <td>{r.categoria}</td>
                      <td>{r.repartidor}</td>
                      <td>{r.vendedor}</td>
                      <td>{fmtFechaHora(r.created_at)}</td>
                      <td style={{ textAlign: "right" }}>
                        <button
                          type="button"
                          className="t-more t-more--danger"
                          disabled={eliminandoId === r.id}
                          onClick={() => eliminarRechazo(r)}
                        >
                          {eliminandoId === r.id ? "Eliminando…" : "Eliminar"}
                        </button>
                      </td>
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
