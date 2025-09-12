// ====== Dataset demo (sin backend) ======
const PLATOS = [
  { nombre: "Porotos con Riendas", categoria: "Chilena", descripcion: "Clásico con tallarines, longaniza y porotos.", precio: 4500, disponible: true,  imagenUrl: "https://easyways.cl/storage/20200909161345porotos%20con%20riendas.jpg" },
  { nombre: "Cazuela de Vacuno",   categoria: "Sopas",   descripcion: "Caldo con carne, zapallo y verduras.",        precio: 5200, disponible: true,  imagenUrl: "https://cloudfront-us-east-1.images.arcpublishing.com/copesa/F3K5PQNPDNB5JDDD6HJRK5ATN4.jpeg" },
  { nombre: "Empanadas de Pino",   categoria: "Empanadas", descripcion:"Horneadas con carne, huevo y aceitunas.",   precio: 1500, disponible: true,  imagenUrl: "https://www.gourmet.cl/wp-content/uploads/2016/09/Empanadas-web-1.jpg" },
  { nombre: "Sopaipillas",         categoria: "Chilena",  descripcion: "Crujientes, ideales con pebre.",            precio: 800,  disponible: true,  imagenUrl: "https://www.curiouscuisiniere.com/wp-content/uploads/2020/03/Chilean-sopaipillas-con-pebre-8031.1200-735x612.jpg" },
  { nombre: "Mote con Huesillos",  categoria: "Postres",  descripcion: "Clásico refrescante chileno.",              precio: 1200, disponible: true,  imagenUrl: "https://cocinachilena.cl/wp-content/uploads/2012/04/mote-con-huesillos-10-scaled.jpg" },
  { nombre: "Leche Asada",         categoria: "Postres",  descripcion: "Postre casero caramelizado.",                precio: 1800, disponible: false, imagenUrl: "https://img-global.cpcdn.com/recipes/cc65e8d8060ded6b/1200x630cq80/photo.jpg" },
  { nombre: "Empanadas de Queso",  categoria: "Empanadas", descripcion:"Fritas, queso derretido.",                  precio: 1300, disponible: true,  imagenUrl: "https://cocinachilena.cl/wp-content/uploads/2022/05/empanada-queso-frita-4.jpg" },
  { nombre: "Sopa de Pollo",       categoria: "Sopas",    descripcion: "Suave y reconfortante.",                    precio: 3000, disponible: true,  imagenUrl: "https://www.curiouscuisiniere.com/wp-content/uploads/2020/03/Chilean-sopaipillas-con-pebre-8031.1200-735x612.jpg" },
  { nombre: "Chorrillana",         categoria: "Chilena",  descripcion: "Papas, carne, cebolla y huevo.",            precio: 6800, disponible: true,  imagenUrl: "https://www.paulinacocina.net/wp-content/uploads/2024/01/chorrillana-chilena-Paulina-Cocina-Recetas-1722251891.jpg" },
  { nombre: "Suspiro Limeño",      categoria: "Postres",  descripcion: "Dulce y cremoso.",                          precio: 1900, disponible: true,  imagenUrl: "https://www.hola.com/horizon/original_aspect_ratio/680d5adae8a7-suspiro-promperu-z.jpg" },
  { nombre: "Chicha",              categoria: "Bebidas",  descripcion: "Tradicional bebida de temporada.",          precio: 900,  disponible: true,  imagenUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRqzf60ru3RjT8MZSbeh-movzyBQ2wS_jpKSA&s" },
  { nombre: "Mote con Leche",      categoria: "Bebidas",  descripcion: "Refrescante y nutritivo.",                  precio: 1000, disponible: true,  imagenUrl: "https://www.recetas.com.bo/sites/default/files/2024-11/postre-moteleche-con-manjar.jpg" },
];

// ====== Estado en memoria (demo) ======
let estado = {
  pagina: 1,
  porPagina: 9,
  q: "",
  categoria: "",
  orden: "",
  carrito: [] // { nombre, precio, cantidad }
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);
const fmtCLP = n => (Number(n) || 0).toLocaleString("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 });

// ====== Render de cards ======
function renderLista(lista) {
  const cont = $("#catalogoRow");
  cont.innerHTML = lista.map(p => `
    <div class="col-12 col-sm-6 col-lg-4">
      <div class="card card-plate h-100">
        <span class="badge ${p.disponible ? "text-bg-warning" : "text-bg-secondary"} badge-estado">
          ${p.disponible ? "Disponible" : "No disponible"}
        </span>
        <img src="${p.imagenUrl}" class="card-img-top" alt="${p.nombre}">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title fw-bold text-warning-emphasis">${p.nombre}</h5>
          <p class="card-text text-muted flex-grow-1">${p.descripcion}</p>
          <div class="d-flex justify-content-between align-items-center">
            <span class="plate-price">${fmtCLP(p.precio)}</span>
            <button class="btn btn-warning text-white fw-semibold" data-add="${p.nombre}" ${p.disponible ? "" : "disabled"}>
              Pedir
            </button>
          </div>
        </div>
      </div>
    </div>
  `).join("");
}

// ====== Paginación ======
function renderPaginacion(total) {
  const totalPag = Math.max(1, Math.ceil(total / estado.porPagina));
  estado.pagina = Math.min(Math.max(1, estado.pagina), totalPag);
  const ul = $("#paginacion");
  let html = `
    <li class="page-item ${estado.pagina === 1 ? "disabled" : ""}">
      <button class="page-link" data-p="${estado.pagina - 1}">«</button>
    </li>`;
  for (let p = 1; p <= totalPag; p++) {
    html += `
      <li class="page-item ${p === estado.pagina ? "active" : ""}">
        <button class="page-link" data-p="${p}">${p}</button>
      </li>`;
  }
  html += `
    <li class="page-item ${estado.pagina === totalPag ? "disabled" : ""}">
      <button class="page-link" data-p="${estado.pagina + 1}">»</button>
    </li>`;
  ul.innerHTML = html;
}

// ====== Filtro + Orden + Paginación ======
function filtrarOrdenarPaginar() {
  let lista = [...PLATOS];

  // Buscar
  const q = estado.q.trim().toLowerCase();
  if (q) {
    lista = lista.filter(p =>
      p.nombre.toLowerCase().includes(q) ||
      (p.descripcion || "").toLowerCase().includes(q)
    );
  }

  // Categoría
  if (estado.categoria) {
    lista = lista.filter(p => p.categoria === estado.categoria);
  }

  // Orden
  switch (estado.orden) {
    case "precio-asc":  lista.sort((a, b) => a.precio - b.precio); break;
    case "precio-desc": lista.sort((a, b) => b.precio - a.precio); break;
    case "nombre-asc":  lista.sort((a, b) => a.nombre.localeCompare(b.nombre)); break;
    case "nombre-desc": lista.sort((a, b) => b.nombre.localeCompare(a.nombre)); break;
  }

  // Paginación
  const total = lista.length;
  renderPaginacion(total);
  const ini = (estado.pagina - 1) * estado.porPagina;
  const fin = ini + estado.porPagina;
  renderLista(lista.slice(ini, fin));

  $("#catalogoMsg").textContent = total ? "" : "No hay platos que coincidan con tu búsqueda.";
}

// ====== Carrito (demo en memoria) ======
function actualizarMiniCarrito() {
  const cant = estado.carrito.reduce((a, b) => a + b.cantidad, 0);
  const total = estado.carrito.reduce((a, b) => a + b.cantidad * b.precio, 0);
  $("#miniCantidad").textContent = cant;
  $("#miniTotal").textContent = fmtCLP(total);
  $("#carritoTotal").textContent = fmtCLP(total);

  const list = $("#carritoList");
  list.innerHTML = estado.carrito.length
    ? estado.carrito.map(i => `
        <div class="d-flex align-items-center justify-content-between">
          <div>
            <div class="fw-semibold">${i.nombre}</div>
            <small class="text-muted">${fmtCLP(i.precio)} × ${i.cantidad}</small>
          </div>
          <div class="btn-group btn-group-sm">
            <button class="btn btn-outline-secondary" data-minus="${i.nombre}">–</button>
            <button class="btn btn-outline-secondary" data-plus="${i.nombre}">+</button>
            <button class="btn btn-outline-danger" data-del="${i.nombre}"><i class="bi bi-trash"></i></button>
          </div>
        </div>
      `).join("")
    : `<div class="text-muted">Tu carrito está vacío (demo).</div>`;
}

function addToCart(nombre) {
  const plato = PLATOS.find(p => p.nombre === nombre);
  if (!plato) return;
  const idx = estado.carrito.findIndex(x => x.nombre === nombre);
  if (idx >= 0) estado.carrito[idx].cantidad += 1;
  else estado.carrito.push({ nombre: plato.nombre, precio: plato.precio, cantidad: 1 });
  actualizarMiniCarrito();

  const t = bootstrap.Toast.getOrCreateInstance(document.getElementById("toastOk"));
  t.show();
}

// ====== Listeners ======
document.addEventListener("partials:loaded", () => {
  // Filtros
  $("#q").addEventListener("input", (e) => { estado.q = e.target.value; estado.pagina = 1; filtrarOrdenarPaginar(); });
  $("#categoria").addEventListener("change", (e) => { estado.categoria = e.target.value; estado.pagina = 1; filtrarOrdenarPaginar(); });
  $("#orden").addEventListener("change", (e) => { estado.orden = e.target.value; estado.pagina = 1; filtrarOrdenarPaginar(); });
  $("#btnLimpiar").addEventListener("click", () => {
    estado.q = ""; estado.categoria = ""; estado.orden = ""; estado.pagina = 1;
    // Reset visual
    $("#q").value = ""; $("#categoria").value = ""; $("#orden").value = "";
    filtrarOrdenarPaginar();
  });

  // Paginación
  $("#paginacion").addEventListener("click", (ev) => {
    const btn = ev.target.closest("button[data-p]");
    if (!btn) return;
    estado.pagina = Number(btn.dataset.p);
    filtrarOrdenarPaginar();
  });

  // Delegación: agregar al carrito
  $("#catalogoRow").addEventListener("click", (ev) => {
    const btn = ev.target.closest("button[data-add]");
    if (!btn) return;
    addToCart(btn.dataset.add);
  });

  // Delegación: controles carrito
  $("#carritoList").addEventListener("click", (ev) => {
    const minus = ev.target.closest("button[data-minus]");
    const plus  = ev.target.closest("button[data-plus]");
    const del   = ev.target.closest("button[data-del]");
    if (minus) {
      const nombre = minus.dataset.minus;
      const i = estado.carrito.findIndex(x => x.nombre === nombre);
      if (i >= 0) {
        estado.carrito[i].cantidad -= 1;
        if (estado.carrito[i].cantidad <= 0) estado.carrito.splice(i, 1);
        actualizarMiniCarrito();
      }
    } else if (plus) {
      const nombre = plus.dataset.plus;
      const i = estado.carrito.findIndex(x => x.nombre === nombre);
      if (i >= 0) { estado.carrito[i].cantidad += 1; actualizarMiniCarrito(); }
    } else if (del) {
      const nombre = del.dataset.del;
      estado.carrito = estado.carrito.filter(x => x.nombre !== nombre);
      actualizarMiniCarrito();
    }
  });

  // Primer render
  filtrarOrdenarPaginar();
  actualizarMiniCarrito();
});
