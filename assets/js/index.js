// ====== Config ======
const PRODUCTOS_ESTATICOS = [
  {
    id: 1,
    nombre: "Empanadas de Pino",
    descripcion: "Deliciosas empanadas caseras con carne, huevo y aceitunas",
    precio: 1500,
    disponible: true,
    imagenUrl: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=480&h=320&fit=crop"
  },
  {
    id: 2,
    nombre: "Cazuela de Cordero",
    descripcion: "Tradicional cazuela chilena con cordero y verduras frescas",
    precio: 3500,
    disponible: true,
    imagenUrl: "https://images.unsplash.com/photo-1547592180-85f173990554?w=480&h=320&fit=crop"
  },
  {
    id: 3,
    nombre: "Pastel de Choclo",
    descripcion: "El clásico pastel de choclo con pino y pollo",
    precio: 2800,
    disponible: false,
    imagenUrl: "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=480&h=320&fit=crop"
  },
  {
    id: 4,
    nombre: "Completo Italiano",
    descripcion: "Completo con palta, tomate y mayonesa",
    precio: 1800,
    disponible: true,
    imagenUrl: "https://images.unsplash.com/photo-1551782450-17144efb9c50?w=480&h=320&fit=crop"
  },
  {
    id: 5,
    nombre: "Sopaipillas",
    descripcion: "Sopaipillas caseras con pebre o chancaca",
    precio: 800,
    disponible: true,
    imagenUrl: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=480&h=320&fit=crop"
  }
];

// ====== Sesión / Navbar ======
function getUser() {
  try { 
    return JSON.parse(localStorage.getItem("elcomilonUser")) || null; 
  } catch { 
    return null; 
  }
}

function applySessionToNavbar() {
  const user = getUser();
  const adminBtn = document.getElementById("adminBtn");
  const btnLogin = document.getElementById("btnLogin");
  const btnLoginWrap = document.getElementById("btnLoginWrap");
  const usuarioNavbar = document.getElementById("usuarioNavbar");
  const nombreUsuario = document.getElementById("nombreUsuario");
  const btnLogout = document.getElementById("btnLogout");

  if (user && user.email) {
    // Mostrar dropdown de usuario
    usuarioNavbar?.classList.remove("d-none");
    if (btnLoginWrap) btnLoginWrap.classList.add("d-none");
    if (btnLogin) btnLogin.classList.add("d-none");
    if (nombreUsuario) nombreUsuario.textContent = user.email;

    // Botón admin por rol
    if (user.rol && user.rol.toLowerCase() === "admin") {
      adminBtn?.classList.remove("d-none");
    } else {
      adminBtn?.classList.add("d-none");
    }
  } else {
    // No logueado
    adminBtn?.classList.add("d-none");
    usuarioNavbar?.classList.add("d-none");
    if (btnLoginWrap) btnLoginWrap.classList.remove("d-none");
    if (btnLogin) btnLogin.classList.remove("d-none");
  }

  // Logout
  btnLogout?.addEventListener("click", () => {
    localStorage.removeItem("elcomilonUser");
    location.reload();
  });
}

// ====== Platos destacados ======
function cargarPlatosDestacados() {
  console.log("🔍 Cargando platos destacados desde array estático...");
  
  const row = document.getElementById("destacadosRow");
  const msg = document.getElementById("platosMsg");
  
  if (!row) {
    console.error("❌ No se encontró el elemento destacadosRow");
    return;
  }

  msg.textContent = "Cargando destacados...";

  try {
    // Usar datos estáticos en lugar de fetch
    const platos = PRODUCTOS_ESTATICOS;
    console.log("📦 Productos cargados:", platos.length);

    if (!Array.isArray(platos) || !platos.length) {
      msg.textContent = "No hay platos destacados todavía.";
      return;
    }

    // Tomamos los primeros 3 disponibles
    const platosDisponibles = platos.filter(p => p.disponible);
    const top3 = platosDisponibles.slice(0, 3);
    
    console.log("✅ Mostrando", top3.length, "platos destacados");
    
    row.innerHTML = top3.map((p, i) => {
      const img = p.imagenUrl || `https://source.unsplash.com/480x320/?food,plate,${i + 1}`;
      const disponible = !!p.disponible;

      return `
        <div class="col-12 col-md-6 col-lg-4">
          <div class="card card-plate h-100 border-0 shadow-soft position-relative">
            <span class="badge ${disponible ? "text-bg-warning" : "text-bg-secondary"} badge-estado">
              ${disponible ? "Disponible" : "No disponible"}
            </span>
            <img src="${img}" class="card-img-top" alt="${p.nombre || "Plato"}" 
                 style="height: 250px; object-fit: cover;" 
                 onerror="this.src='https://via.placeholder.com/480x320/f8f9fa/6c757d?text=Imagen+no+disponible'" />
            <div class="card-body d-flex flex-column">
              <h5 class="card-title fw-bold text-warning-emphasis">${p.nombre || "Plato"}</h5>
              <p class="card-text text-muted flex-grow-1">${p.descripcion || ""}</p>
              <div class="d-flex justify-content-between align-items-center">
                <span class="fs-5 fw-bold text-warning-emphasis">$${p.precio ? p.precio.toLocaleString('es-CL') : 0}</span>
                <button class="btn btn-warning text-white fw-semibold" onclick="agregarAlCarrito(${p.id})">
                  Agregar al Carrito
                </button>
              </div>
            </div>
          </div>
        </div>`;
    }).join("");

    msg.textContent = "";
    console.log("✅ Platos destacados cargados exitosamente");
    
  } catch (err) {
    console.error("❌ Error al cargar platos:", err);
    msg.textContent = "Error al cargar los platos destacados.";
  }
}

// ====== Carrito de compras (según requerimientos) ======
function inicializarCarrito() {
  // Crear carrito vacío si no existe
  if (!localStorage.getItem('carritoElComilon')) {
    localStorage.setItem('carritoElComilon', JSON.stringify([]));
  }
}

function agregarAlCarrito(productoId) {
  const producto = PRODUCTOS_ESTATICOS.find(p => p.id === productoId);
  
  if (!producto || !producto.disponible) {
    alert('Este producto no está disponible.');
    return;
  }

  // Obtener carrito actual
  let carrito = JSON.parse(localStorage.getItem('carritoElComilon') || '[]');
  
  // Verificar si el producto ya está en el carrito
  const productoExistente = carrito.find(item => item.id === productoId);
  
  if (productoExistente) {
    productoExistente.cantidad++;
  } else {
    carrito.push({
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      cantidad: 1,
      imagenUrl: producto.imagenUrl
    });
  }
  
  // Guardar carrito actualizado
  localStorage.setItem('carritoElComilon', JSON.stringify(carrito));
  
  // Mostrar confirmación
  alert(`"${producto.nombre}" agregado al carrito!`);
  
  // Actualizar contador del carrito si existe
  actualizarContadorCarrito();
}

function actualizarContadorCarrito() {
  const carrito = JSON.parse(localStorage.getItem('carritoElComilon') || '[]');
  const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);
  
  // Buscar elemento del contador (si existe en tu navbar)
  const contadorCarrito = document.getElementById('contadorCarrito');
  if (contadorCarrito) {
    contadorCarrito.textContent = totalItems;
    contadorCarrito.style.display = totalItems > 0 ? 'inline' : 'none';
  }
}

// ====== Init ======
document.addEventListener("DOMContentLoaded", () => {
  console.log("🚀 Iniciando aplicación El Comilón (Frontend Only)...");
  inicializarCarrito();
  applySessionToNavbar();
  cargarPlatosDestacados();
  actualizarContadorCarrito();
});