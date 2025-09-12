// ====== Config ======
const BASE_URL = "http://localhost:8080/api"; // ajusta si cambia tu backend

// ====== Sesión / Navbar ======
function getUser() {
  try { return JSON.parse(localStorage.getItem("elcomilonUser")) || null; }
  catch { return null; }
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
async function cargarPlatosDestacados() {
  const row = document.getElementById("destacadosRow");
  const msg = document.getElementById("platosMsg");
  if (!row) return;

  msg.textContent = "Cargando destacados...";

  try {
    const res = await fetch(`${BASE_URL}/platos`);
    if (!res.ok) throw new Error("No se pudieron obtener los platos");
    const platos = await res.json();

    if (!Array.isArray(platos) || !platos.length) {
      msg.textContent = "No hay platos destacados todavía.";
      return;
    }

    // Tomamos 3
    const top3 = platos.slice(0, 3);
    row.innerHTML = top3.map((p, i) => {
      const img = p.imagenUrl && /^https?:\/\//i.test(p.imagenUrl)
        ? p.imagenUrl
        : `https://source.unsplash.com/480x320/?food,plate,${i + 1}`;

      const disponible = !!p.disponible;

      return `
        <div class="col-12 col-md-6 col-lg-4">
          <div class="card card-plate h-100 border-0 shadow-soft position-relative">
            <span class="badge ${disponible ? "text-bg-warning" : "text-bg-secondary"} badge-estado">
              ${disponible ? "Disponible" : "No disponible"}
            </span>
            <img src="${img}" class="card-img-top" alt="${p.nombre || "Plato"}" />
            <div class="card-body d-flex flex-column">
              <h5 class="card-title fw-bold text-warning-emphasis">${p.nombre || "Plato"}</h5>
              <p class="card-text text-muted flex-grow-1">${p.descripcion || ""}</p>
              <div class="d-flex justify-content-between align-items-center">
                <span class="fs-5 fw-bold text-warning-emphasis">$${p.precio ?? 0}</span>
                <a href="/pages/pedido.html" class="btn btn-warning text-white fw-semibold">
                  Pedir
                </a>
              </div>
            </div>
          </div>
        </div>`;
    }).join("");

    msg.textContent = "";
  } catch (err) {
    msg.textContent = "No se pudo cargar platos: " + err.message;
  }
}

// ====== Init ======
document.addEventListener("DOMContentLoaded", () => {
  applySessionToNavbar();
  cargarPlatosDestacados();
});
