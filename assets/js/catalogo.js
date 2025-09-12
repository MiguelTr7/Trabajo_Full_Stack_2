/***********************
 * Catálogo + Carrito (LocalStorage)
 * - Persistencia de productos y carrito
 * - Mismo diseño, filtros, orden, paginación y offcanvas
 ************************/

// ====== Claves de storage ======
const KEYS = {
  PRODUCTS: "elcomilon_products",
  USER: "elcomilonUser",
  CART_PREFIX: "carrito_"
};

// ====== Utilidades ======
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);
const fmtCLP = (n) =>
  (Number(n) || 0).toLocaleString("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0
  });

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// ====== Usuario y carrito ======
function getUser() {
  return readJSON(KEYS.USER, null);
}
function getCartKey() {
  const u = getUser();
  return KEYS.CART_PREFIX + (u?.email || "anon");
}
function getCart() {
  return readJSON(getCartKey(), []);
}
function setCart(cart) {
  writeJSON(getCartKey(), cart);
}

// ====== Dataset base (seeding, una sola vez si no hay productos) ======
const PLATOS_SEED = [
  { nombre: "Porotos con Riendas", categoria: "Chilena",   descripcion: "Clásico con tallarines, longaniza y porotos.", precio: 4500, disponible: true,  imagenUrl: "https://easyways.cl/storage/20200909161345porotos%20con%20riendas.jpg" },
  { nombre: "Cazuela de Vacuno",   categoria: "Sopas",     descripcion: "Caldo con carne, zapallo y verduras.",         precio: 5200, disponible: true,  imagenUrl: "https://cloudfront-us-east-1.images.arcpublishing.com/copesa/F3K5PQNPDNB5JDDD6HJRK5ATN4.jpeg" },
  { nombre: "Empanadas de Pino",   categoria: "Empanadas", descripcion: "Horneadas con carne, huevo y aceitunas.",      precio: 1500, disponible: true,  imagenUrl: "https://www.gourmet.cl/wp-content/uploads/2016/09/Empanadas-web-1.jpg" },
  { nombre: "Sopaipillas",         categoria: "Chilena",   descripcion: "Crujientes, ideales con pebre.",               precio: 800,  disponible: true,  imagenUrl: "https://images.unsplash.com/photo-1604908554027-7f1c8fe04c18?q=80&w=1080&auto=format&fit=crop" },
  { nombre: "Mote con Huesillos",  categoria: "Postres",   descripcion: "Clásico refrescante chileno.",                 precio: 1200, disponible: true,  imagenUrl: "https://images.unsplash.com/photo-1514516345957-b04e3bfa9a85?q=80&w=1080&auto=format&fit=crop" },
  { nombre: "Leche Asada",         categoria: "Postres",   descripcion: "Postre casero caramelizado.",                  precio: 1800, disponible: false, imagenUrl: "https://images.unsplash.com/photo-1551024709-8f23befc6cf7?q=80&w=1080&auto=format&fit=crop" },
  { nombre: "Empanadas de Queso",  categoria: "Empanadas", descripcion: "Fritas, queso derretido.",                      precio: 1300, disponible: true,  imagenUrl: "https://images.unsplash.com/photo-1615141982883-3e8f719a9f75?q=80&w=1080&auto=format&fit=crop" },
  { nombre: "Sopa de Pollo",       categoria: "Sopas",     descripcion: "Suave y reconfortante.",                       precio: 3000, disponible: true,  imagenUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1080&auto=format&fit=crop" },
  { nombre: "Chorrillana",         categoria: "Chilena",   descripcion: "Papas, carne, cebolla y huevo.",               precio: 6800, disponible: true,  imagenUrl: "https://images.unsplash.com/photo-1599487488170-d11ec9c1726f?q=80&w=1080&auto=format&fit=crop" },
  { nombre: "Suspiro Limeño",      categoria: "Postres",   descripcion: "Dulce y cremoso.",                             precio: 1900, disponible: true,  imagenUrl: "https://images.unsplash.com/photo-1589710754700-0f7c206e9e2d?q=80&w=1080&auto=format&fit=crop" },
  { nombre: "Chicha",              categoria: "Bebidas",   descripcion: "Tradicional bebida de temporada.",             precio: 900,  disponible: true,  imagenUrl: "https://images.unsplash.com/photo-1541974741047-5f5577d19708?q=80&w=1080&auto=format&fit=crop" },
  { nombre: "Mote con Leche",      categoria: "Bebidas",   descripcion: "Refrescante y nutritivo.",                     precio: 1000, disponible: true,  imagenUrl: "https://images.unsplash.com/photo-1532635048-3a8b8dc79e64?q=80&w=1080&auto=format&fit=crop" }
];

function seedProductsIfNeeded() {
  const exists = readJSON(KEYS.PRODUCTS, null);
  if (!exists || !Array.isArray(exists) || exists.length === 0) {
    writeJSON(KEYS.PRODUCTS, PLATOS_SEED);
  }
}
function loadProducts() {
  return readJSON(KEYS.PRODUCTS, []);
}

// ====== Estado de UI ======
let estado = {
  pagina: 1,
  porPagina: 9,
  q: "",
  categoria: "",
  orden: ""
};

// ====== Render ======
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
          <p class="card-text text-muted flex-grow-1">${p.descripcion || ""}</p>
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

function renderPaginacion(total) {
  const totalPag = Math.max(1, Math.ceil(total / estado.porPagina));
  estado.pagina = Math.min(Math.max(1, estado.pagina), totalPag);
  const ul = $("#paginacion");
  if (!ul) return;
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
  const productos = loadProducts();
  let lista = [...productos];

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

  $("#catalogoMsg") && ($("#catalogoMsg").textContent = total ? "" : "No hay platos que coincidan con tu búsqueda.");
}

// ====== Carrito (persistente en LS) ======
function actualizarMiniCarrito() {
  const cart = getCart();
  const cant = cart.reduce((a, b) => a + (Number(b.cantidad) || 0), 0);
  const total = cart.reduce((a, b) => a + (Number(b.cantidad) || 0) * (Number(b.precio) || 0), 0);

  $("#miniCantidad") && ($("#miniCantidad").textContent = cant);
  $("#miniTotal") && ($("#miniTotal").textContent = fmtCLP(total));
  $("#carritoTotal") && ($("#carritoTotal").textContent = fmtCLP(total));

  const list = $("#carritoList");
  if (!list) return;
  list.innerHTML = cart.length
    ? cart.map(i => `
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
    : `<div class="text-muted">Tu carrito está vacío.</div>`;
}

function addToCartByName(nombre) {
  const productos = loadProducts();
  const plato = productos.find(p => p.nombre === nombre);
  if (!plato) return;

  const key = getCartKey();
  const cart = readJSON(key, []);
  const idx = cart.findIndex(x => x.nombre === plato.nombre);
  if (idx >= 0) {
    cart[idx].cantidad = (Number(cart[idx].cantidad) || 0) + 1;
  } else {
    cart.push({
      nombre: plato.nombre,
      descripcion: plato.descripcion || "",
      imagenUrl: plato.imagenUrl || "",
      precio: Number(plato.precio) || 0,
      cantidad: 1
    });
  }
  writeJSON(key, cart);
  actualizarMiniCarrito();

  const toastEl = document.getElementById("toastOk");
  if (toastEl) bootstrap.Toast.getOrCreateInstance(toastEl).show();
}

function cartMinus(nombre) {
  const key = getCartKey();
  const cart = readJSON(key, []);
  const i = cart.findIndex(x => x.nombre === nombre);
  if (i >= 0) {
    cart[i].cantidad = (Number(cart[i].cantidad) || 0) - 1;
    if (cart[i].cantidad <= 0) cart.splice(i, 1);
    writeJSON(key, cart);
    actualizarMiniCarrito();
  }
}
function cartPlus(nombre) {
  const key = getCartKey();
  const cart = readJSON(key, []);
  const i = cart.findIndex(x => x.nombre === nombre);
  if (i >= 0) {
    cart[i].cantidad = (Number(cart[i].cantidad) || 0) + 1;
    writeJSON(key, cart);
    actualizarMiniCarrito();
  }
}
function cartDel(nombre) {
  const key = getCartKey();
  let cart = readJSON(key, []);
  cart = cart.filter(x => x.nombre !== nombre);
  writeJSON(key, cart);
  actualizarMiniCarrito();
}

// ====== Filtros UI (si existen en esta página) ======
function wireFilters() {
  const q = $("#q");
  const categoria = $("#categoria");
  const orden = $("#orden");
  const btnLimpiar = $("#btnLimpiar");

  if (q) q.addEventListener("input", (e) => { estado.q = e.target.value; estado.pagina = 1; filtrarOrdenarPaginar(); });
  if (categoria) categoria.addEventListener("change", (e) => { estado.categoria = e.target.value; estado.pagina = 1; filtrarOrdenarPaginar(); });
  if (orden) orden.addEventListener("change", (e) => { estado.orden = e.target.value; estado.pagina = 1; filtrarOrdenarPaginar(); });
  if (btnLimpiar) btnLimpiar.addEventListener("click", () => {
    estado.q = ""; estado.categoria = ""; estado.orden = ""; estado.pagina = 1;
    if (q) q.value = ""; if (categoria) categoria.value = ""; if (orden) orden.value = "";
    filtrarOrdenarPaginar();
  });
}

// ====== Listeners ======
function wireEvents() {
  // Paginación
  const pag = $("#paginacion");
  if (pag) {
    pag.addEventListener("click", (ev) => {
      const btn = ev.target.closest("button[data-p]");
      if (!btn) return;
      estado.pagina = Number(btn.dataset.p);
      filtrarOrdenarPaginar();
    });
  }

  // "Pedir" en cards
  $("#catalogoRow").addEventListener("click", (ev) => {
    const btn = ev.target.closest("button[data-add]");
    if (!btn) return;
    addToCartByName(btn.dataset.add);
  });

  // Controles de carrito (offcanvas)
  const clist = $("#carritoList");
  if (clist) {
    clist.addEventListener("click", (ev) => {
      const minus = ev.target.closest("button[data-minus]");
      const plus  = ev.target.closest("button[data-plus]");
      const del   = ev.target.closest("button[data-del]");
      if (minus) cartMinus(minus.dataset.minus);
      else if (plus) cartPlus(plus.dataset.plus);
      else if (del) cartDel(del.dataset.del);
    });
  }
}

// ====== Inicialización ======
function init() {
  seedProductsIfNeeded();
  wireFilters();
  wireEvents();
  filtrarOrdenarPaginar();
  actualizarMiniCarrito();
}

// Si usas partials, espera su evento para que exista el navbar/footer primero
document.addEventListener("partials:loaded", init);
// Fallback por si ya estaban listos
document.addEventListener("DOMContentLoaded", () => {
  // Si ya hay contenido en los partials, inicializa igual
  if ($("[data-partial='navbar']")?.children.length) init();
});
