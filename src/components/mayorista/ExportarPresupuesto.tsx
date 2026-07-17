// src/components/mayorista/ExportarPresupuesto.tsx
import { useRef, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { toPng } from "html-to-image";

interface LineaPresupuesto {
  id: number;
  codArt: number;
  descripcion: string;
  cantidad: number;
  precio: number;
  descuento: number;
  subtotal: number;
}

interface Props {
  lineas: LineaPresupuesto[];
  totalPedido: number;
  profit: number;
  onClose: () => void;
  onClearAndClose: () => void;
}

function fmt(n: number) {
  return n.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function ExportarPresupuesto({ lineas, totalPedido, profit, onClose, onClearAndClose }: Props) {
  const previewRef = useRef<HTMLDivElement>(null);
  const [loadingImg, setLoadingImg] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [nroCliente, setNroCliente] = useState("");
  const [clienteError, setClienteError] = useState(false);
  const fecha = new Date().toLocaleDateString("es-AR");

  const clienteOk = nroCliente.trim() !== "";

  function checkCliente() {
    if (!clienteOk) { setClienteError(true); return false; }
    return true;
  }

  function handleClose() {
    setConfirmando(true);
  }

  // ── Excel ──────────────────────────────────────────────
  function exportExcel() {
    if (!checkCliente()) return;

    const aoa: (string | number)[][] = [
      ["Stock Distribuciones"],
      [`Cliente N°: ${nroCliente}`, "", "", "", "Fecha:", fecha],
      [],
      ["Código", "Descripción", "Precio Unit.", "Cantidad", "Descuento %", "Subtotal"],
      ...lineas.map(l => [l.codArt, l.descripcion, l.precio, l.cantidad, l.descuento || 0, l.subtotal]),
      [],
      ["", "", "", "", "TOTAL", totalPedido],
      ["", "", "", "", "PROFIT", `${profit.toFixed(1)}%`],
    ];

    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws["!cols"] = [{ wch: 12 }, { wch: 40 }, { wch: 14 }, { wch: 10 }, { wch: 12 }, { wch: 14 }];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Presupuesto");
    XLSX.writeFile(wb, `presupuesto_${fecha.replace(/\//g, "-")}.xlsx`);
  }

  // ── PDF ────────────────────────────────────────────────
  function exportPDF() {
    if (!checkCliente()) return;

    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

    // Encabezado
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 34, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("Stock Distribuciones", 14, 12);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Presupuesto Mayorista", 14, 20);
    doc.text(`Fecha: ${fecha}`, 150, 20);
    doc.text(`Cliente N°: ${nroCliente}`, 14, 28);

    doc.setTextColor(0, 0, 0);

    autoTable(doc, {
      startY: 40,
      head: [["Código", "Descripción", "Precio Unit.", "Cant.", "Dto.", "Subtotal"]],
      body: lineas.map(l => [
        l.codArt,
        l.descripcion,
        `$ ${fmt(l.precio)}`,
        l.cantidad,
        l.descuento > 0 ? `${l.descuento.toFixed(2)}%` : "-",
        `$ ${fmt(l.subtotal)}`,
      ]),
      foot: [
        ["", "", "", "", "Total", `$ ${fmt(totalPedido)}`],
        ["", "", "", "", "Profit", `${profit.toFixed(1)}%`],
      ],
      styles: { font: "helvetica", fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [15, 23, 42], textColor: 255, fontStyle: "bold" },
      footStyles: { fillColor: [240, 242, 245], textColor: [15, 23, 42], fontStyle: "bold" },
      columnStyles: {
        0: { cellWidth: 20 },
        1: { cellWidth: 80 },
        2: { cellWidth: 28, halign: "right" },
        3: { cellWidth: 15, halign: "center" },
        4: { cellWidth: 18, halign: "center" },
        5: { cellWidth: 28, halign: "right" },
      },
    });

    doc.save(`presupuesto_${fecha.replace(/\//g, "-")}.pdf`);
  }

  // ── Imagen ─────────────────────────────────────────────
  async function exportImage() {
    if (!checkCliente()) return;
    if (!previewRef.current) return;
    setLoadingImg(true);
    try {
      const png = await toPng(previewRef.current, { pixelRatio: 2, backgroundColor: "#ffffff" });
      const a = document.createElement("a");
      a.href = png;
      a.download = `presupuesto_${fecha.replace(/\//g, "-")}.png`;
      a.click();
    } finally {
      setLoadingImg(false);
    }
  }

  return (
    <div className="may-export-overlay" onClick={handleClose}>
      <div className="may-export-modal" onClick={e => e.stopPropagation()}>

        {/* ── Pantalla de confirmación ── */}
        {confirmando ? (
          <>
            <h3 className="may-export-title">¿Qué querés hacer?</h3>
            <p className="may-export-sub">El presupuesto tiene {lineas.length} ítem{lineas.length !== 1 ? "s" : ""}</p>
            <div className="may-export-confirm-btns">
              <button className="may-export-confirm-btn may-export-confirm-btn--borrar" onClick={onClearAndClose}>
                Borrar presupuesto
              </button>
              <button className="may-export-confirm-btn may-export-confirm-btn--seguir" onClick={onClose}>
                Seguir editando
              </button>
            </div>
          </>
        ) : (
          <>
            <button className="may-export-close" onClick={handleClose}>✕</button>
            <h3 className="may-export-title">Exportar presupuesto</h3>
            <p className="may-export-sub">
              {lineas.length} ítem{lineas.length !== 1 ? "s" : ""} · Total $ {fmt(totalPedido)}
            </p>

            {/* ── N° de cliente (obligatorio) ── */}
            <div className="may-export-cliente">
              <label className="may-export-cliente__label">
                N° de Cliente <span className="may-export-cliente__req">*</span>
              </label>
              <input
                type="text"
                className={`may-export-cliente__input${clienteError && !clienteOk ? " may-export-cliente__input--error" : ""}`}
                placeholder="Ingresá el nro. de cliente"
                value={nroCliente}
                onChange={e => { setNroCliente(e.target.value); if (e.target.value.trim()) setClienteError(false); }}
                autoFocus
              />
              {clienteError && !clienteOk && (
                <span className="may-export-cliente__error">Requerido para exportar</span>
              )}
            </div>

            <div className="may-export-options">
              <button className="may-export-btn" onClick={exportImage} disabled={loadingImg}>
                <span className="may-export-btn__icon">🖼️</span>
                <span className="may-export-btn__label">{loadingImg ? "Generando…" : "Imagen"}</span>
                <span className="may-export-btn__sub">PNG</span>
              </button>
              <button className="may-export-btn" onClick={exportPDF}>
                <span className="may-export-btn__icon">📄</span>
                <span className="may-export-btn__label">PDF</span>
                <span className="may-export-btn__sub">A4</span>
              </button>
              <button className="may-export-btn" onClick={exportExcel}>
                <span className="may-export-btn__icon">📊</span>
                <span className="may-export-btn__label">Excel</span>
                <span className="may-export-btn__sub">XLSX</span>
              </button>
            </div>
          </>
        )}
      </div>

      {/* Div oculto para captura de imagen */}
      <div style={{ position: "fixed", left: -9999, top: 0, pointerEvents: "none" }}>
        <div ref={previewRef} style={{
          width: 640,
          background: "#fff",
          fontFamily: "Arial, sans-serif",
          borderRadius: 12,
          overflow: "hidden",
        }}>
          {/* Header */}
          <div style={{ background: "linear-gradient(135deg, #B24A00 0%, #FF7901 100%)", padding: "20px 28px", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ color: "#fff", fontSize: 20, fontWeight: 800 }}>Stock Distribuciones</div>
              <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 12, marginTop: 2 }}>Presupuesto Mayorista</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 12 }}>{fecha}</div>
              {nroCliente && (
                <div style={{ color: "#fff", fontSize: 13, fontWeight: 700, marginTop: 4 }}>
                  Cliente N°: {nroCliente}
                </div>
              )}
            </div>
          </div>

          {/* Tabla */}
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ background: "#FFF3EC" }}>
                {["Código", "Descripción", "Precio Unit.", "Cant.", "Dto.", "Subtotal"].map(h => (
                  <th key={h} style={{ padding: "10px 12px", textAlign: "left", fontWeight: 700, fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lineas.map((l, i) => (
                <tr key={l.id} style={{ background: i % 2 === 0 ? "#fff" : "#FFF6EF", borderBottom: "1px solid #F4E6DB" }}>
                  <td style={{ padding: "10px 12px", color: "#B24A00", fontWeight: 700 }}>{l.codArt}</td>
                  <td style={{ padding: "10px 12px", color: "#1a1a2e", fontWeight: 500 }}>{l.descripcion}</td>
                  <td style={{ padding: "10px 12px", color: "#64748b" }}>$ {fmt(l.precio)}</td>
                  <td style={{ padding: "10px 12px", textAlign: "center" }}>{l.cantidad}</td>
                  <td style={{ padding: "10px 12px", textAlign: "center", color: l.descuento > 0 ? "#f59e0b" : "#94a3b8" }}>
                    {l.descuento > 0 ? `${l.descuento.toFixed(2)}%` : "-"}
                  </td>
                  <td style={{ padding: "10px 12px", fontWeight: 700, color: "#1a1a2e" }}>$ {fmt(l.subtotal)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr style={{ background: "#B24A00" }}>
                <td colSpan={5} style={{ padding: "14px 12px", color: "rgba(255,255,255,0.7)", fontWeight: 700, fontSize: 13 }}>TOTAL</td>
                <td style={{ padding: "14px 12px", color: "#fff", fontWeight: 800, fontSize: 15 }}>$ {fmt(totalPedido)}</td>
              </tr>
              <tr style={{ background: "#7A3100" }}>
                <td colSpan={5} style={{ padding: "10px 12px", color: "rgba(255,255,255,0.7)", fontWeight: 700, fontSize: 12 }}>PROFIT</td>
                <td style={{ padding: "10px 12px", color: "#22c55e", fontWeight: 800, fontSize: 14 }}>{profit.toFixed(1)}%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
