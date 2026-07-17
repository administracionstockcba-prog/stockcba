// src/components/clientes/AltaClienteForm.tsx
// ─────────────────────────────────────────────────────────────
//  FORMULARIO PÚBLICO DE ALTA DE CLIENTES  (ruta /altacliente)
//  Mobile-first. No requiere login: cualquiera con el link puede
//  cargar una solicitud. Cada registro lleva una CONDICIÓN
//  (alta / baja / modificación) que administración filtra luego
//  en el dashboard (/clientes).
// ─────────────────────────────────────────────────────────────
import { useState } from "react";
import { supabaseClient } from "../../lib/supabaseClient";
import {
  CONDICIONES,
  CONDICION_LABEL,
  DIAS_VENTA,
  FRECUENCIAS,
  CONDICIONES_PAGO,
  CONDICIONES_IMPOSITIVAS,
  MAX_PALABRAS_OBS,
  type Condicion,
} from "../../lib/clientes";
import { Field, Select, TextareaLimitada } from "./campos";

interface FormState {
  condicion: Condicion;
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

const ESTADO_INICIAL: FormState = {
  condicion: "ALTA",
  razon_social: "",
  codigo: "",
  domicilio_fiscal: "",
  domicilio_comercial: "",
  dia_venta: "",
  frecuencia_venta: "",
  condicion_pago: "",
  cuit: "",
  condicion_impositiva: "",
  contacto: "",
  localidad: "",
  vendedor: "",
  observaciones: "",
  cambio_razon_social: "",
};

const SI_NO = ["Sí", "No"];

export default function AltaClienteForm() {
  const [form, setForm] = useState<FormState>(ESTADO_INICIAL);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [exito, setExito] = useState(false);

  function set<K extends keyof FormState>(campo: K, valor: FormState[K]) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  function validar(): string {
    if (form.condicion === "ALTA") {
      if (!form.razon_social.trim()) return "La razón social es obligatoria.";
      if (!form.contacto.trim()) return "El teléfono del cliente es obligatorio.";
      if (!form.vendedor.trim()) return "El nombre del vendedor es obligatorio.";
    }
    if (form.condicion === "MODIFICACION") {
      if (!form.codigo.trim()) return "El código de cliente es obligatorio.";
      if (!form.razon_social.trim()) return "La razón social es obligatoria.";
      if (!form.vendedor.trim()) return "El nombre del vendedor es obligatorio.";
      if (!form.observaciones.trim()) return "El campo Modificación es obligatorio.";
    }
    if (form.condicion === "BAJA") {
      if (!form.codigo.trim()) return "El código de cliente es obligatorio.";
      if (!form.razon_social.trim()) return "La razón social es obligatoria.";
      if (!form.vendedor.trim()) return "El nombre del vendedor es obligatorio.";
    }
    return "";
  }

  async function handleSubmit(e: React.SyntheticEvent) {
    e.preventDefault();
    const err = validar();
    if (err) { setError(err); return; }

    setLoading(true);
    setError("");

    const payload = {
      condicion: form.condicion,
      fecha: new Date().toISOString(),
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

    const { error: errDb } = await supabaseClient.from("clientes").insert(payload);

    if (errDb) {
      console.error("Error al guardar cliente:", errDb.message, errDb);
      setError("No se pudo guardar. Revisá tu conexión e intentá de nuevo.");
      setLoading(false);
      return;
    }

    setLoading(false);
    setExito(true);
  }

  function cargarOtro() {
    setForm({ ...ESTADO_INICIAL, vendedor: form.vendedor });
    setExito(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (exito) {
    return (
      <div className="alta-wrap">
        <div className="alta-card">
          <div className="alta-success">
            <div className="alta-success__check">✓</div>
            <h2>¡Solicitud enviada!</h2>
            <p>Los datos llegaron al equipo de administración.</p>
            <button className="btn btn--ghost btn--md" onClick={cargarOtro}>
              Cargar otro cliente
            </button>
          </div>
        </div>
      </div>
    );
  }

  const esAlta = form.condicion === "ALTA";
  const esMod = form.condicion === "MODIFICACION";
  const esBaja = form.condicion === "BAJA";

  return (
    <div className="alta-wrap">
      <div className="alta-card">
        <img src="/img/stock_naranja.png" alt="Stock Distribuciones" className="alta-logo" />
        <h1 className="alta-title">Alta de cliente</h1>
        <p className="alta-subtitle">Completá los datos del cliente</p>

        {error && <p className="alta-msg alta-msg--error">{error}</p>}

        <form className="alta-form" onSubmit={handleSubmit} noValidate>
          <Field label="Tipo de solicitud">
            <div className="seg" role="group" aria-label="Tipo de solicitud">
              {CONDICIONES.map((c) => (
                <button
                  key={c}
                  type="button"
                  className="seg__btn"
                  aria-pressed={form.condicion === c}
                  onClick={() => { set("condicion", c); setError(""); }}
                >
                  {CONDICION_LABEL[c]}
                </button>
              ))}
            </div>
          </Field>

          {/* ── MODIFICACION ─────────────────────────────────── */}
          {esMod && (
            <>
              <Field label="Código cliente" requerido>
                <input
                  type="text"
                  className="field-input"
                  placeholder="Código asignado al cliente"
                  value={form.codigo}
                  onChange={(e) => set("codigo", e.target.value)}
                />
              </Field>

              <Field label="Razón social" requerido>
                <input
                  type="text"
                  className="field-input"
                  placeholder="Nombre o razón social"
                  value={form.razon_social}
                  onChange={(e) => set("razon_social", e.target.value)}
                />
              </Field>

              <Field label="Domicilio">
                <input
                  type="text"
                  className="field-input"
                  placeholder="Domicilio del cliente"
                  value={form.domicilio_fiscal}
                  onChange={(e) => set("domicilio_fiscal", e.target.value)}
                />
              </Field>

              <Field label="Localidad">
                <input
                  type="text"
                  className="field-input"
                  placeholder="Localidad del cliente"
                  value={form.localidad}
                  onChange={(e) => set("localidad", e.target.value)}
                />
              </Field>

              <Field label="Nombre de vendedor" requerido>
                <input
                  type="text"
                  className="field-input"
                  placeholder="Nombre del vendedor"
                  value={form.vendedor}
                  onChange={(e) => set("vendedor", e.target.value)}
                />
              </Field>

              <Field label="Modificación" requerido>
                <TextareaLimitada
                  value={form.observaciones}
                  onChange={(v) => set("observaciones", v)}
                  max={MAX_PALABRAS_OBS}
                  placeholder="Describí qué datos hay que modificar (hasta 60 palabras)"
                />
              </Field>
            </>
          )}

          {/* ── BAJA ─────────────────────────────────────────── */}
          {esBaja && (
            <>
              <Field label="Código cliente" requerido>
                <input
                  type="text"
                  className="field-input"
                  placeholder="Código asignado al cliente"
                  value={form.codigo}
                  onChange={(e) => set("codigo", e.target.value)}
                />
              </Field>

              <Field label="Razón social" requerido>
                <input
                  type="text"
                  className="field-input"
                  placeholder="Nombre o razón social"
                  value={form.razon_social}
                  onChange={(e) => set("razon_social", e.target.value)}
                />
              </Field>

              <Field label="Domicilio">
                <input
                  type="text"
                  className="field-input"
                  placeholder="Domicilio del cliente"
                  value={form.domicilio_fiscal}
                  onChange={(e) => set("domicilio_fiscal", e.target.value)}
                />
              </Field>

              <Field label="Localidad">
                <input
                  type="text"
                  className="field-input"
                  placeholder="Localidad del cliente"
                  value={form.localidad}
                  onChange={(e) => set("localidad", e.target.value)}
                />
              </Field>

              <Field label="Nombre de vendedor" requerido>
                <input
                  type="text"
                  className="field-input"
                  placeholder="Nombre del vendedor"
                  value={form.vendedor}
                  onChange={(e) => set("vendedor", e.target.value)}
                />
              </Field>

              <Field label="Motivo de baja">
                <TextareaLimitada
                  value={form.observaciones}
                  onChange={(v) => set("observaciones", v)}
                  max={MAX_PALABRAS_OBS}
                  placeholder="Explicá el motivo de la baja (hasta 60 palabras)"
                />
              </Field>

              <Field label="¿Es cambio de razón social?">
                <Select value={form.cambio_razon_social} onChange={(v) => set("cambio_razon_social", v)} placeholder="Elegí una opción" options={SI_NO} />
              </Field>
            </>
          )}

          {/* ── ALTA ─────────────────────────────────────────── */}
          {esAlta && (
            <>
              <Field label="CUIT">
                <input
                  type="text"
                  inputMode="numeric"
                  className="field-input"
                  placeholder="20-12345678-9"
                  value={form.cuit}
                  onChange={(e) => set("cuit", e.target.value)}
                />
              </Field>

              <Field label="Razón social" requerido>
                <input
                  type="text"
                  className="field-input"
                  placeholder="Nombre o razón social"
                  value={form.razon_social}
                  onChange={(e) => set("razon_social", e.target.value)}
                />
              </Field>

              <Field label="Domicilio fiscal">
                <input
                  type="text"
                  className="field-input"
                  placeholder="Calle, número"
                  value={form.domicilio_fiscal}
                  onChange={(e) => set("domicilio_fiscal", e.target.value)}
                />
              </Field>

              <Field label="Domicilio comercial">
                <input
                  type="text"
                  className="field-input"
                  placeholder="Calle, número"
                  value={form.domicilio_comercial}
                  onChange={(e) => set("domicilio_comercial", e.target.value)}
                />
              </Field>

              <Field label="Localidad">
                <input
                  type="text"
                  className="field-input"
                  placeholder="Localidad"
                  value={form.localidad}
                  onChange={(e) => set("localidad", e.target.value)}
                />
              </Field>

              <div className="grid-2">
                <Field label="Día de venta">
                  <Select value={form.dia_venta} onChange={(v) => set("dia_venta", v)} placeholder="Elegí un día" options={DIAS_VENTA} />
                </Field>
                <Field label="Frecuencia de venta">
                  <Select value={form.frecuencia_venta} onChange={(v) => set("frecuencia_venta", v)} placeholder="Elegí frecuencia" options={FRECUENCIAS} />
                </Field>
              </div>

              <div className="grid-2">
                <Field label="Condición de pago">
                  <Select value={form.condicion_pago} onChange={(v) => set("condicion_pago", v)} placeholder="Elegí condición" options={CONDICIONES_PAGO} />
                </Field>
                <Field label="Condición impositiva">
                  <Select value={form.condicion_impositiva} onChange={(v) => set("condicion_impositiva", v)} placeholder="Elegí condición" options={CONDICIONES_IMPOSITIVAS} />
                </Field>
              </div>

              <Field label="Teléfono del cliente" requerido>
                <input
                  type="tel"
                  inputMode="tel"
                  className="field-input"
                  placeholder="Número de teléfono"
                  value={form.contacto}
                  onChange={(e) => set("contacto", e.target.value)}
                />
              </Field>

              <Field label="Nombre vendedor" requerido>
                <input
                  type="text"
                  className="field-input"
                  placeholder="Nombre del vendedor"
                  value={form.vendedor}
                  onChange={(e) => set("vendedor", e.target.value)}
                />
              </Field>

              <Field label="Observaciones">
                <TextareaLimitada
                  value={form.observaciones}
                  onChange={(v) => set("observaciones", v)}
                  max={MAX_PALABRAS_OBS}
                  placeholder="Notas o aclaraciones (hasta 60 palabras)"
                />
              </Field>

              <Field label="¿Es cambio de razón social?">
                <Select value={form.cambio_razon_social} onChange={(v) => set("cambio_razon_social", v)} placeholder="Elegí una opción" options={SI_NO} />
              </Field>
            </>
          )}

          <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={loading}>
            {loading ? "Guardando…" : "Guardar"}
          </button>
        </form>
      </div>
    </div>
  );
}
