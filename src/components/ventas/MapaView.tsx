// src/components/ventas/MapaView.tsx
// ─────────────────────────────────────────────────────────────
//  VISTA "MAPA" del módulo de Ventas (/dashboard).
//  Mapa de los clientes del padrón (los que tienen domicilio
//  geocodificado), con markers coloreados por repartidor.
//  Filtros opcionales por vendedor y/o repartidor.
// ─────────────────────────────────────────────────────────────
import { useEffect, useMemo, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { Field, Select } from "../clientes/campos";
import { colorPorRepartidor, traerClientesGeo, type ClienteGeo } from "../../lib/mapa";

const CENTRO_CORDOBA: [number, number] = [-31.4201, -64.1888];

export default function MapaView() {
  const [clientes, setClientes] = useState<ClienteGeo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [vendedor, setVendedor] = useState("");
  const [repartidor, setRepartidor] = useState("");

  const mapaRef = useRef<HTMLDivElement>(null);
  const mapaInstancia = useRef<any>(null);
  const capaMarkers = useRef<any>(null);

  useEffect(() => {
    let activo = true;
    (async () => {
      const data = await traerClientesGeo();
      if (!activo) return;
      if (data.length === 0) setError("Todavía no hay clientes geocodificados.");
      setClientes(data);
      setLoading(false);
    })();
    return () => {
      activo = false;
    };
  }, []);

  const vendedores = useMemo(
    () => [...new Set(clientes.map((c) => c.vendedor).filter(Boolean) as string[])].sort((a, b) => a.localeCompare(b)),
    [clientes]
  );
  const repartidores = useMemo(
    () => [...new Set(clientes.map((c) => c.repartidor).filter(Boolean) as string[])].sort((a, b) => a.localeCompare(b)),
    [clientes]
  );

  const filtrados = useMemo(() => {
    return clientes.filter((c) => (!vendedor || c.vendedor === vendedor) && (!repartidor || c.repartidor === repartidor));
  }, [clientes, vendedor, repartidor]);

  const colores = useMemo(() => colorPorRepartidor(repartidores), [repartidores]);

  const repartidoresVisibles = useMemo(
    () => [...new Set(filtrados.map((c) => c.repartidor).filter(Boolean) as string[])].sort((a, b) => a.localeCompare(b)),
    [filtrados]
  );

  // Inicializa el mapa una sola vez, apenas el <div> exista en el DOM
  // (el contenedor recién se monta cuando termina de cargar, así que este
  // efecto tiene que reintentar cuando cambian loading/error, no solo al
  // montar el componente).
  useEffect(() => {
    if (!mapaRef.current || mapaInstancia.current) return;
    let cancelado = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelado || !mapaRef.current || mapaInstancia.current) return;
      const mapa = L.map(mapaRef.current).setView(CENTRO_CORDOBA, 12);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(mapa);
      mapaInstancia.current = mapa;
      capaMarkers.current = L.layerGroup().addTo(mapa);
      dibujarMarkers();
    })();
    return () => {
      cancelado = true;
    };
  }, [loading, error]);

  // Destruye el mapa solo cuando el componente se desmonta de verdad.
  useEffect(() => {
    return () => {
      mapaInstancia.current?.remove();
      mapaInstancia.current = null;
    };
  }, []);

  // Redibuja los markers cuando cambia el filtro o llegan los datos.
  useEffect(() => {
    dibujarMarkers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtrados]);

  async function dibujarMarkers() {
    if (!mapaInstancia.current || !capaMarkers.current) return;
    const L = (await import("leaflet")).default;
    capaMarkers.current.clearLayers();

    for (const c of filtrados) {
      const color = (c.repartidor && colores.get(c.repartidor)) || "#666";
      const icono = L.divIcon({
        className: "",
        html: `<span style="display:block;width:14px;height:14px;border-radius:50%;background:${color};border:2px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.25)"></span>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      });
      L.marker([c.lat, c.lon], { icon: icono })
        .bindPopup(
          `<strong>${escapeHtml(c.razon_social)}</strong><br>${escapeHtml(c.domicilio ?? "")}, ${escapeHtml(c.localidad ?? "")}<br>` +
            `Vendedor: ${escapeHtml(c.vendedor ?? "—")}<br>Repartidor: ${escapeHtml(c.repartidor ?? "—")}<br>Recorrido: ${escapeHtml(c.recorrido ?? "—")}`
        )
        .addTo(capaMarkers.current);
    }
  }

  return (
    <>
      <div className="content-head">
        <div>
          <h1 className="content-head__h">Mapa de clientes</h1>
          <p className="content-head__sub">Clientes del padrón geocodificados, coloreados por repartidor.</p>
        </div>
      </div>

      <div className="content-body">
        <div className="toolbar toolbar--rechazos">
          <Field label="Vendedor">
            <Select value={vendedor} onChange={setVendedor} placeholder="Todos" options={vendedores} />
          </Field>
          <Field label="Repartidor">
            <Select value={repartidor} onChange={setRepartidor} placeholder="Todos" options={repartidores} />
          </Field>
          {!loading && !error && (
            <span className="count-pill">
              {filtrados.length} {filtrados.length === 1 ? "cliente" : "clientes"}
            </span>
          )}
        </div>

        {loading && (
          <div className="skel-list" aria-hidden>
            <div className="skel" /><div className="skel" /><div className="skel" />
          </div>
        )}

        {!loading && error && <div className="empty">{error}</div>}

        {!loading && !error && (
          <>
            <div ref={mapaRef} style={{ height: "60vh", minHeight: 360, borderRadius: 12, overflow: "hidden" }} />
            {repartidoresVisibles.length > 0 && (
              <div className="mapa-leyenda">
                {repartidoresVisibles.map((r) => (
                  <span key={r} className="mapa-leyenda__item">
                    <span className="mapa-leyenda__punto" style={{ background: colores.get(r) }} />
                    {r}
                  </span>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]!));
}
