// Reglas de validación adicionales
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

function setInvalid(input, msg) {
  input.classList.add("is-invalid");
  const fb = input.parentElement.querySelector(".invalid-feedback");
  if (fb && msg) fb.textContent = msg;
}
function setValid(input) {
  input.classList.remove("is-invalid");
  input.classList.add("is-valid");
}

function validarFormulario(form) {
  let ok = true;

  const nombre = form.nombre;
  const email = form.email;
  const mensaje = form.mensaje;

  // Nombre: requerido, min 3
  if (!nombre.value.trim() || nombre.value.trim().length < 3) {
    setInvalid(nombre, "Ingresa al menos 3 caracteres.");
    ok = false;
  } else {
    setValid(nombre);
  }

  // Email: requerido + regex
  if (!email.value.trim() || !emailRegex.test(email.value.trim())) {
    setInvalid(email, "Ingresa un correo válido (ej. nombre@dominio.cl).");
    ok = false;
  } else {
    setValid(email);
  }

  // Mensaje: requerido, min 10
  if (!mensaje.value.trim() || mensaje.value.trim().length < 10) {
    setInvalid(mensaje, "Escribe al menos 10 caracteres.");
    ok = false;
  } else {
    setValid(mensaje);
  }

  return ok;
}

function limpiarValidaciones(form) {
  [...form.querySelectorAll(".is-valid, .is-invalid")].forEach(el => {
    el.classList.remove("is-valid", "is-invalid");
  });
}

document.addEventListener("partials:loaded", () => {
  const form = document.getElementById("contactForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    limpiarValidaciones(form);

    // Validación nativa + personalizada
    const nativaOk = form.checkValidity();
    const customOk = validarFormulario(form);

    // Marca estilo Bootstrap si falla nativa
    form.classList.add("was-validated");

    if (nativaOk && customOk) {
      // Simulación de envío (frontend)
      // Aquí podrías guardar en LS si el profe pide evidencia (opcional):
      // const mensajes = JSON.parse(localStorage.getItem("contact_msgs") || "[]");
      // mensajes.push({ nombre: form.nombre.value, email: form.email.value, asunto: form.asunto.value, mensaje: form.mensaje.value, fecha: new Date().toISOString() });
      // localStorage.setItem("contact_msgs", JSON.stringify(mensajes));

      // Reseteo y toast
      form.reset();
      limpiarValidaciones(form);
      form.classList.remove("was-validated");

      const toast = bootstrap.Toast.getOrCreateInstance(document.getElementById("toastContactoOk"));
      toast.show();
    }
  });

  // Limpia estado de validación al teclear
  ["input", "change", "keyup"].forEach(evt => {
    form.addEventListener(evt, (e) => {
      const el = e.target.closest(".form-control");
      if (!el) return;
      el.classList.remove("is-valid", "is-invalid");
    });
  });
});
