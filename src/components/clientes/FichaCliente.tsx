// src/components/clientes/FichaCliente.tsx
// ─────────────────────────────────────────────────────────────
//  FICHA COMPLETA DEL CLIENTE  (ruta /clientes/ficha?id=…)
//  Solo admin. Muestra la ficha editable: actualizar, eliminar
//  o volver al dashboard. El id viaja por querystring porque el
//  sitio es estático (sin rutas dinámicas server-side).
// ─────────────────────────────────────────────────────────────
import { useEffect, useMemo, useState } from "react";
import { supabaseClient } from "../../lib/supabaseClient";
import {
  CONDICIONES,
  CONDICION_LABEL,
  DIAS_VENTA,
  FRECUENCIAS,
  CONDICIONES_PAGO,
  CONDICIONES_IMPOSITIVAS,
  MAX_PALABRAS_OBS,
  fmtFecha,
  fmtFechaHora,
  val,
  type Cliente,
  type Condicion,
} from "../../lib/clientes";
import { Field, Select, TextareaLimitada } from "./campos";

// Estado de edición: todos los campos como string (sin null) para los inputs.
interface Edit {
  condicion: Condicion;
  fecha: string;
  razon_social: string;
  codigo: string;
  domicilio_fiscal: string;
  domicilio_comercial: string;
  dia_venta: string;
  frecuencia_venta: string;
  condicion_pago: string;
  cuit: string;
  condicion_impositiva: string;
  contacto: string;
  localidad: string;
  vendedor: string;
  observaciones: string;
  cambio_razon_social: string;
}

const SI_NO = ["Sí", "No"];

function aEdit(c: Cliente): Edit {
  return {
    condicion: c.condicion,
    fecha: c.fecha ?? "",
    razon_social: c.razon_social ?? "",
    codigo: c.codigo ?? "",
    domicilio_fiscal: c.domicilio_fiscal ?? "",
    domicilio_comercial: c.domicilio_comercial ?? "",
    dia_venta: c.dia_venta ?? "",
    frecuencia_venta: c.frecuencia_venta ?? "",
    condicion_pago: c.condicion_pago ?? "",
    cuit: c.cuit ?? "",
    condicion_impositiva: c.condicion_impositiva ?? "",
    contacto: c.contacto ?? "",
    localidad: c.localidad ?? "",
    vendedor: c.vendedor ?? "",
    observaciones: c.observaciones ?? "",
    cambio_razon_social: c.cambio_razon_social ? "Sí" : "No",
  };
}

function volver() {
  window.location.href = "/dashboard";
}

export default function FichaCliente() {
  const [id] = useState(() =>
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("id")
      : null
  );

  const [original, setOriginal] = useState<Cliente | null>(null);
  const [form, setForm] = useState<Edit | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [togglingOk, setTogglingOk] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [toast, setToast] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      setNotFound(true);
      return;
    }
    let activo = true;
    (async () => {
      const { data, error } = await supabaseClient
        .from("clientes")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (!activo) return;
      if (error) {
        console.error("Error al traer el cliente:", error.message, error);
        setToast({ tipo: "error", texto: "No se pudo cargar la ficha." });
        setLoading(false);
        return;
      }
      if (!data) {
        setNotFound(true);
      } else {
        setOriginal(data as Cliente);
        setForm(aEdit(data as Cliente));
      }
      setLoading(false);
    })();
    return () => {
      activo = false;
    };
  }, [id]);

  const dirty = useMemo(() => {
    if (!original || !form) return false;
    return JSON.stringify(aEdit(original)) !== JSON.stringify(form);
  }, [original, form]);

  function set<K extends keyof Edit>(campo: K, valor: Edit[K]) {
    setForm((f) => (f ? { ...f, [campo]: valor } : f));
  }

  function descartar() {
    if (original) setForm(aEdit(original));
    setToast(null);
  }

  async function guardar() {
    if (!id || !form) return;
    if (!form.razon_social.trim()) {
      setToast({ tipo: "error", texto: "La razón social no puede quedar vacía." });
      return;
    }
    setSaving(true);
    setToast(null);

    const payload = {
      condicion: form.condicion,
      fecha: form.fecha || null,
      razon_social: form.razon_social.trim(),
      codigo: form.codigo.trim() || null,
      domicilio_fiscal: form.domicilio_fiscal.trim() || null,
      domicilio_comercial: form.domicilio_comercial.trim() || null,
      dia_venta: form.dia_venta || null,
      frecuencia_venta: form.frecuencia_venta || null,
      condicion_pago: form.condicion_pago || null,
      cuit: form.cuit.trim() || null,
      condicion_impositiva: form.condicion_impositiva || null,
      contacto: form.contacto.trim() || null,
      localidad: form.localidad.trim() || null,
      vendedor: form.vendedor.trim() || null,
      observaciones: form.observaciones.trim() || null,
      cambio_razon_social: form.cambio_razon_social === "Sí",
    };

    const { data, error } = await supabaseClient
      .from("clientes")
      .update(payload)
      .eq("id", id)
      .select("*")
      .maybeSingle();

    setSaving(false);
    if (error || !data) {
      console.error("Error al actualizar:", error?.message, error);
      setToast({ tipo: "error", texto: "No se pudieron guardar los cambios." });
      return;
    }
    setOriginal(data as Cliente);
    setForm(aEdit(data as Cliente));
    setToast({ tipo: "ok", texto: "Cambios guardados." });
  }

  async function toggleOk() {
    if (!id || !original) return;
    setTogglingOk(true);
    const nuevoOk = !original.ok;
    const { data, error } = await supabaseClient
      .from("clientes")
      .update({ ok: nuevoOk })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    setTogglingOk(false);
    if (error || !data) {
      setToast({ tipo: "error", texto: "No se pudo actualizar el estado OK." });
      return;
    }
    setOriginal(data as Cliente);
    setForm(aEdit(data as Cliente));
    setToast({ tipo: "ok", texto: nuevoOk ? "Cliente marcado como OK." : "Marca OK quitada." });
  }

  async function eliminar() {
    if (!id) return;
    setDeleting(true);
    const { error } = await supabaseClient.from("clientes").delete().eq("id", id);
    if (error) {
      console.error("Error al eliminar:", error.message, error);
      setToast({ tipo: "error", texto: "No se pudo eliminar el cliente." });
      setDeleting(false);
      setConfirm(false);
      return;
    }
    // Volvemos al dashboard tras eliminar.
    window.location.href = "/dashboard";
  }

  // ── Estados de pantalla ──
  if (loading) {
    return (
      <Layout titulo="Ficha del cliente">
        <div className="ficha-wrap">
          <div className="skel" style={{ height: 360 }} />
        </div>
      </Layout>
    );
  }

  if (notFound || !form || !original) {
    return (
      <Layout titulo="Ficha del cliente">
        <div className="ficha-wrap">
          <div className="empty">
            <p className="empty__big">No encontramos esta ficha</p>
            <p>El cliente no existe o el enlace es incorrecto.</p>
            <div style={{ marginTop: 16 }}>
              <button className="btn btn--primary btn--md" onClick={volver}>Volver al listado</button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  const inicial = (original.razon_social || "?").trim().charAt(0).toUpperCase();

  return (
    <Layout titulo="Ficha del cliente">
      <div className="ficha-wrap">
        <div className="ficha-grid">
          {/* Identidad */}
          <aside className="ficha-aside">
            <div className="ficha-avatar">{inicial}</div>
            <div className="ficha-name">{original.razon_social}</div>
            <div className="ficha-aside__cuit">CUIT {val(original.cuit)}</div>
            <div style={{ marginTop: 8 }}>
              <span className={`badge badge--${original.condicion}`}>
                {CONDICION_LABEL[original.condicion]}
              </span>
            </div>
            <div className="ficha-aside__sep" />
            <div className="ficha-aside__stats">
              <Stat k="Código" v={val(original.codigo)} />
              <Stat k="Fecha" v={fmtFecha(original.fecha)} />
              <Stat k="Vendedor" v={val(original.vendedor)} />
              <Stat k="Localidad" v={val(original.localidad)} />
              <Stat k="Cargado" v={fmtFechaHora(original.created_at)} />
            </div>
          </aside>

          {/* Edición */}
          <section className="ficha-panel">
            <h2 className="ficha-panel__title">Datos del cliente</h2>
            <p className="ficha-panel__sub">Editá la información y guardá los cambios.</p>

            {toast && (
              <div className={`ficha-toast ficha-toast--${toast.tipo}`}>{toast.texto}</div>
            )}

            <div className="ficha-fields">
              <Field label="Tipo de solicitud" full>
                <div className="seg" role="group" aria-label="Tipo de solicitud">
                  {CONDICIONES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className="seg__btn"
                      aria-pressed={form.condicion === c}
                      onClick={() => set("condicion", c)}
                    >
                      {CONDICION_LABEL[c]}
                    </button>
                  ))}
                </div>
              </Field>

              <Field label="Razón social" requerido full>
                <input className="field-input" value={form.razon_social} onChange={(e) => set("razon_social", e.target.value)} />
              </Field>

              <Field label="Código de cliente">
                <input className="field-input" placeholder="Asignado por administración" value={form.codigo} onChange={(e) => set("codigo", e.target.value)} />
              </Field>
              <Field label="CUIT">
                <input className="field-input" inputMode="numeric" value={form.cuit} onChange={(e) => set("cuit", e.target.value)} />
              </Field>

              <Field label="Fecha">
                <input type="date" className="field-input" value={form.fecha} onChange={(e) => set("fecha", e.target.value)} />
              </Field>

              <Field label="Domicilio fiscal" full>
                <input className="field-input" value={form.domicilio_fiscal} onChange={(e) => set("domicilio_fiscal", e.target.value)} />
              </Field>
              <Field label="Domicilio comercial" full>
                <input className="field-input" value={form.domicilio_comercial} onChange={(e) => set("domicilio_comercial", e.target.value)} />
              </Field>

              <Field label="Localidad">
                <input className="field-input" value={form.localidad} onChange={(e) => set("localidad", e.target.value)} />
              </Field>
              <Field label="Vendedor">
                <input className="field-input" value={form.vendedor} onChange={(e) => set("vendedor", e.target.value)} />
              </Field>

              <Field label="Día de venta">
                <Select value={form.dia_venta} onChange={(v) => set("dia_venta", v)} placeholder="Elegí un día" options={DIAS_VENTA} />
              </Field>
              <Field label="Frecuencia de venta">
                <Select value={form.frecuencia_venta} onChange={(v) => set("frecuencia_venta", v)} placeholder="Elegí frecuencia" options={FRECUENCIAS} />
              </Field>

              <Field label="Condición de pago">
                <Select value={form.condicion_pago} onChange={(v) => set("condicion_pago", v)} placeholder="Elegí condición" options={CONDICIONES_PAGO} />
              </Field>
              <Field label="Condición impositiva">
                <Select value={form.condicion_impositiva} onChange={(v) => set("condicion_impositiva", v)} placeholder="Elegí condición" options={CONDICIONES_IMPOSITIVAS} />
              </Field>

              <Field label="Contacto" full>
                <input className="field-input" value={form.contacto} onChange={(e) => set("contacto", e.target.value)} />
              </Field>

              <Field label="¿Es cambio de razón social?">
                <Select value={form.cambio_razon_social} onChange={(v) => set("cambio_razon_social", v)} placeholder="Elegí una opción" options={SI_NO} />
              </Field>

              <Field label={form.condicion === "BAJA" ? "Motivo" : "Observaciones"} full>
                <TextareaLimitada
                  value={form.observaciones}
                  onChange={(v) => set("observaciones", v)}
                  max={MAX_PALABRAS_OBS}
                  placeholder={
                    form.condicion === "BAJA"
                      ? "Motivo de la baja (hasta 60 palabras)"
                      : "Notas o aclaraciones (hasta 60 palabras)"
                  }
                />
              </Field>
            </div>

            <div className="ficha-actions">
              <button className="btn btn--ghost btn--md" onClick={descartar} disabled={!dirty || saving}>
                Descartar cambios
              </button>
              <button className="btn btn--primary btn--md" onClick={guardar} disabled={!dirty || saving}>
                {saving ? "Guardando…" : "Guardar cambios"}
              </button>
              <button
                className={`btn btn--md ${original.ok ? "btn--ok-active" : "btn--ok"}`}
                onClick={toggleOk}
                disabled={togglingOk || saving}
                title={original.ok ? "Quitar marca OK" : "Marcar cliente como OK"}
              >
                {togglingOk ? "…" : original.ok ? "✓ OK" : "OK"}
              </button>
              <span className="ficha-actions__spacer" />
              {!confirm && (
                <button className="btn btn--danger btn--md" onClick={() => setConfirm(true)} disabled={saving}>
                  Eliminar
                </button>
              )}
            </div>

            {confirm && (
              <div className="confirm">
                <span className="confirm__txt">¿Eliminar esta ficha? No se puede deshacer.</span>
                <button className="btn btn--ghost btn--md" onClick={() => setConfirm(false)} disabled={deleting}>
                  Cancelar
                </button>
                <button className="btn btn--danger-solid btn--md" onClick={eliminar} disabled={deleting}>
                  {deleting ? "Eliminando…" : "Sí, eliminar"}
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </Layout>
  );
}

function Layout({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="ficha-page">
      <div className="ficha-bar">
        <button className="ficha-back" onClick={volver}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M11 18l-6-6 6-6" /></svg>
          Volver
        </button>
        <span className="ficha-bar__title">{titulo}</span>
      </div>
      {children}
    </div>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="ficha-stat">
      <span className="ficha-stat__k">{k}</span>
      <span className="ficha-stat__v">{v}</span>
    </div>
  );
}
