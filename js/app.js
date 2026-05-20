/**
 * Asientos contables Perú (PCGE) — lógica hardcodeada.
 * IGV: 18% sobre base imponible.
 */

const IGV_PORCENTAJE = 0.18;

/** Plantillas de líneas por tipo de operación (cuenta, descripción, lado). */
const PLANTILLAS = {
  venta: [
    { cuenta: "121", descripcion: "Cuentas por cobrar comerciales – terceros", lado: "debe", monto: "total" },
    { cuenta: "701", descripcion: "Mercaderías – venta", lado: "haber", monto: "base" },
    { cuenta: "40111", descripcion: "Tributos por pagar – IGV", lado: "haber", monto: "igv" },
  ],
  compra: [
    { cuenta: "601", descripcion: "Mercaderías – compra", lado: "debe", monto: "base" },
    { cuenta: "40111", descripcion: "Tributos por pagar – IGV (crédito fiscal)", lado: "debe", monto: "igv" },
    { cuenta: "421", descripcion: "Cuentas por pagar comerciales – terceros", lado: "haber", monto: "total" },
  ],
};

const historial = [];

const formulario = document.getElementById("formulario-producto");
const asientoActual = document.getElementById("asiento-actual");
const listadoAsientos = document.getElementById("listado-asientos");
const btnLimpiar = document.getElementById("btn-limpiar");

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const nombre = document.getElementById("nombre").value.trim();
  const costo = parseFloat(document.getElementById("costo").value);
  const tipo = formulario.tipo.value;

  if (!nombre) {
    alert("Ingrese el nombre del producto.");
    return;
  }

  if (!Number.isFinite(costo) || costo <= 0) {
    alert("Ingrese un costo válido mayor a cero.");
    return;
  }

  const asiento = crearAsiento({ nombre, base: costo, tipo });
  historial.unshift(asiento);

  renderizarAsiento(asientoActual, asiento);
  renderizarHistorial();
  formulario.reset();
  formulario.tipo.value = tipo;
});

btnLimpiar.addEventListener("click", () => {
  if (!confirm("¿Eliminar todo el historial de asientos?")) return;
  historial.length = 0;
  asientoActual.className = "vacio";
  asientoActual.innerHTML = "<p>Complete el formulario para ver el asiento contable.</p>";
  renderizarHistorial();
});

function crearAsiento({ nombre, base, tipo }) {
  const igv = redondear(base * IGV_PORCENTAJE);
  const total = redondear(base + igv);
  const montos = { base, igv, total };

  const lineas = PLANTILLAS[tipo].map((plantilla) => ({
    cuenta: plantilla.cuenta,
    descripcion: plantilla.descripcion,
    debe: plantilla.lado === "debe" ? montos[plantilla.monto] : 0,
    haber: plantilla.lado === "haber" ? montos[plantilla.monto] : 0,
  }));

  return {
    id: Date.now(),
    fecha: new Date(),
    producto: nombre,
    tipo,
    base,
    igv,
    total,
    glosa: tipo === "venta"
      ? `Venta de mercadería: ${nombre}`
      : `Compra de mercadería: ${nombre}`,
    lineas,
  };
}

function redondear(valor) {
  return Math.round(valor * 100) / 100;
}

function formatoMoneda(valor) {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
    minimumFractionDigits: 2,
  }).format(valor);
}

function formatoFecha(fecha) {
  return new Intl.DateTimeFormat("es-PE", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(fecha);
}

function renderizarAsiento(contenedor, asiento) {
  contenedor.className = "";
  contenedor.innerHTML = htmlAsiento(asiento);
}

function renderizarHistorial() {
  if (historial.length === 0) {
    listadoAsientos.className = "vacio";
    listadoAsientos.innerHTML = "<p>No hay asientos registrados.</p>";
    btnLimpiar.hidden = true;
    return;
  }

  btnLimpiar.hidden = false;
  listadoAsientos.className = "";
  listadoAsientos.innerHTML = historial
    .map(
      (asiento) => `
      <article class="item-historial">
        <div class="cabecera-item">
          <div>
            <h3>${escapar(asiento.producto)} ${badgeTipo(asiento.tipo)}</h3>
            <time datetime="${asiento.fecha.toISOString()}">${formatoFecha(asiento.fecha)}</time>
          </div>
        </div>
        ${htmlAsiento(asiento, true)}
      </article>
    `
    )
    .join("");
}

function htmlAsiento(asiento, compacto = false) {
  const totalDebe = asiento.lineas.reduce((s, l) => s + l.debe, 0);
  const totalHaber = asiento.lineas.reduce((s, l) => s + l.haber, 0);

  return `
    <div class="meta-asiento">
      <span>Glosa: <strong>${escapar(asiento.glosa)}</strong></span>
      <span>Base: <strong>${formatoMoneda(asiento.base)}</strong></span>
      <span>IGV (18%): <strong>${formatoMoneda(asiento.igv)}</strong></span>
      <span>Total: <strong>${formatoMoneda(asiento.total)}</strong></span>
      ${compacto ? "" : badgeTipo(asiento.tipo)}
    </div>
    <table class="tabla-asiento">
      <thead>
        <tr>
          <th>Cuenta</th>
          <th>Descripción</th>
          <th>Debe (S/)</th>
          <th>Haber (S/)</th>
        </tr>
      </thead>
      <tbody>
        ${asiento.lineas
          .map(
            (linea) => `
          <tr>
            <td>${linea.cuenta}</td>
            <td>${escapar(linea.descripcion)}</td>
            <td class="numero debe">${linea.debe ? formatoMoneda(linea.debe) : "—"}</td>
            <td class="numero haber">${linea.haber ? formatoMoneda(linea.haber) : "—"}</td>
          </tr>
        `
          )
          .join("")}
      </tbody>
      <tfoot>
        <tr>
          <td colspan="2">Totales</td>
          <td class="numero debe">${formatoMoneda(totalDebe)}</td>
          <td class="numero haber">${formatoMoneda(totalHaber)}</td>
        </tr>
      </tfoot>
    </table>
  `;
}

function badgeTipo(tipo) {
  const clase = tipo === "venta" ? "badge-venta" : "badge-compra";
  const texto = tipo === "venta" ? "Venta" : "Compra";
  return `<span class="badge-tipo ${clase}">${texto}</span>`;
}

function escapar(texto) {
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
}
