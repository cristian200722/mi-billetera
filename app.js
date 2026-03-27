let movimientos = JSON.parse(localStorage.getItem("movimientos")) || [];

function guardar() {
  localStorage.setItem("movimientos", JSON.stringify(movimientos));
}

function agregarMovimiento(tipo) {
  let monto = parseFloat(document.getElementById("monto").value);
  let desc = document.getElementById("desc").value;

  if (!monto || monto <= 0) {
    alert("Ingrese un monto válido");
    return;
  }

  let categoria = tipo === "gasto"
    ? document.getElementById("categoria").value
    : "ingreso";

  let movimiento = {
    id: Date.now(),
    tipo,
    monto,
    desc,
    categoria,
    fecha: new Date()
  };

  movimientos.push(movimiento);

  guardar();
  mostrar();

  document.getElementById("monto").value = "";
  document.getElementById("desc").value = "";
}

function eliminarMovimiento(id) {
  movimientos = movimientos.filter(m => m.id !== id);
  guardar();
  mostrar();
}

function calcularSaldo() {
  return movimientos.reduce((total, m) =>
    m.tipo === "ingreso" ? total + m.monto : total - m.monto, 0);
}

/* 📅 HOY */
function resumenHoy() {
  let hoy = new Date().toDateString();

  let ingresos = 0;
  let gastos = 0;

  movimientos.forEach(m => {
    let fecha = new Date(m.fecha).toDateString();

    if (fecha === hoy) {
      if (m.tipo === "ingreso") ingresos += m.monto;
      else gastos += m.monto;
    }
  });

  document.getElementById("ingresosHoy").textContent = ingresos;
  document.getElementById("gastosHoy").textContent = gastos;
}

/* 📊 SEMANA */
function resumenSemanal() {
  let hoy = new Date();
  let semana = new Date();
  semana.setDate(hoy.getDate() - 7);

  let ingresos = 0;
  let gastos = 0;

  movimientos.forEach(m => {
    let fecha = new Date(m.fecha);

    if (fecha >= semana) {
      if (m.tipo === "ingreso") ingresos += m.monto;
      else gastos += m.monto;
    }
  });

  document.getElementById("ingresosSemana").textContent = ingresos;
  document.getElementById("gastosSemana").textContent = gastos;
}

/* 📆 MES */
function resumenMensual() {
  let hoy = new Date();
  let mes = hoy.getMonth();
  let año = hoy.getFullYear();

  let ingresos = 0;
  let gastos = 0;

  movimientos.forEach(m => {
    let fecha = new Date(m.fecha);

    if (fecha.getMonth() === mes && fecha.getFullYear() === año) {
      if (m.tipo === "ingreso") ingresos += m.monto;
      else gastos += m.monto;
    }
  });

  document.getElementById("ingresosMes").textContent = ingresos;
  document.getElementById("gastosMes").textContent = gastos;
}

/* 📅 FILTRO */
function filtrarPorFechas() {
  let inicio = new Date(document.getElementById("fechaInicio").value);
  let fin = new Date(document.getElementById("fechaFin").value);

  let filtrados = movimientos.filter(m => {
    let fecha = new Date(m.fecha);
    return fecha >= inicio && fecha <= fin;
  });

  mostrarLista(filtrados);
}

/* 📋 LISTA */
function mostrarLista(listaMovimientos) {
  let lista = document.getElementById("lista");
  lista.innerHTML = "";

  listaMovimientos.slice().reverse().forEach(m => {
    let li = document.createElement("li");

    let signo = m.tipo === "ingreso" ? "+" : "-";

    li.innerHTML = `
      <strong>${signo}$${m.monto}</strong><br>
      ${m.desc} (${m.categoria})<br>
      <small>${new Date(m.fecha).toLocaleDateString()}</small><br>
      <button onclick="eliminarMovimiento(${m.id})">Eliminar</button>
    `;

    lista.appendChild(li);
  });
}

/* 📆 POR DÍAS */
function resumenPorDias() {
  let dias = {};

  movimientos.forEach(m => {
    let fecha = new Date(m.fecha).toLocaleDateString();

    if (!dias[fecha]) {
      dias[fecha] = { ingresos: 0, gastos: 0 };
    }

    if (m.tipo === "ingreso") dias[fecha].ingresos += m.monto;
    else dias[fecha].gastos += m.monto;
  });

  let cont = document.getElementById("resumenDias");
  cont.innerHTML = "";

  Object.keys(dias).reverse().forEach(fecha => {
    let li = document.createElement("li");

    li.innerHTML = `
      📅 ${fecha}<br>
      +$${dias[fecha].ingresos} | -$${dias[fecha].gastos}
    `;

    cont.appendChild(li);
  });
}

/* 📈 GRÁFICA */
let chart;

function renderGrafica() {
  let categorias = {};

  movimientos.forEach(m => {
    if (m.tipo === "gasto") {
      categorias[m.categoria] = (categorias[m.categoria] || 0) + m.monto;
    }
  });

  let ctx = document.getElementById("grafica").getContext("2d");

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "pie",
    data: {
      labels: Object.keys(categorias),
      datasets: [{
        data: Object.values(categorias)
      }]
    }
  });
}

/* 🔄 GENERAL */
function mostrar() {
  mostrarLista(movimientos);
  document.getElementById("saldo").textContent = calcularSaldo();

  resumenHoy();
  resumenSemanal();
  resumenMensual();
  resumenPorDias();
  renderGrafica();
}

mostrar();