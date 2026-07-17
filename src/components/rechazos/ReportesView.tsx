// src/components/rechazos/ReportesView.tsx
// ─────────────────────────────────────────────────────────────
//  PÁGINA "REPORTES" del dashboard. Trae los rechazos, permite
//  filtrarlos (vendedor/repartidor/categoría/fecha) y muestra los
//  gráficos de ReportesRechazos sobre el conjunto filtrado.
// ─────────────────────────────────────────────────────────────
import { useEffect, useMemo, useState } from "react";
import { supabaseClient } from "../../lib/supabaseClient";
import { CATEGORIAS_RECHAZO, MOTIVOS_RECHAZO, REPARTIDORES, VENDEDORES_RECHAZO, type Rechazo } from "../../lib/rechazos";
import ReportesRechazos from "./ReportesRechazos";

export default function ReportesView() {
  const [rechazos, setRechazos] = useState<Rechazo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [vendedor, setVendedor] = useState("");
  const [repartidor, setRepartidor] = useState("");
  const [categoria, setCategoria] = useState("");
  const [motivo, setMotivo] = useState("");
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
      if (motivo && r.motivo !== motivo) return false;
      const fecha = r.created_at.slice(0, 10);
      if (desde && fecha < desde) return false;
      if (hasta && fecha > hasta) return false;
      return true;
    });
  }, [rechazos, vendedor, repartidor, categoria, motivo, desde, hasta]);

  const hayFiltros = !!(vendedor || repartidor || categoria || motivo || desde || hasta);

  function limpiarFiltros() {
    setVendedor("");
    setRepartidor("");
    setCategoria("");
    setMotivo("");
    setDesde("");
    setHasta("");
  }

  return (
    <>
      <div className="content-head">
        <div>
          <h1 className="content-head__h">Reportes</h1>
          <p className="content-head__sub">Estadísticas de rechazos por vendedor, repartidor, categoría y motivo.</p>
        </div>
      </div>

      <div className="content-body">
        <div className="rp-filterbar">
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
          <select className="field-select field-select--motivo" value={motivo} onChange={(e) => setMotivo(e.target.value)}>
            <option value="">Motivo: todos</option>
            {MOTIVOS_RECHAZO.map((m) => (
              <option key={m} value={m}>{m}</option>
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
            <span className="count-pill count-pill--push">
              {filtrados.length} {filtrados.length === 1 ? "registro" : "registros"}
            </span>
          )}
        </div>

        {loading && rechazos.length === 0 && (
          <div className="skel-list" aria-hidden>
            <div className="skel" /><div className="skel" /><div className="skel" />
          </div>
        )}

        {!loading && error && <div className="empty">{error}</div>}

        {!loading && !error && <ReportesRechazos rechazos={filtrados} />}
      </div>
    </>
  );
}
