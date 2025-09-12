(async () => {
  const slots = document.querySelectorAll('[data-partial]');
  const loadPartial = async (name) => {
    // Usa rutas absolutas desde la raíz del repo
    const url = `/partials/${name}.html`;
    const resp = await fetch(url, { cache: "no-store" });
    if (!resp.ok) throw new Error(`No se pudo cargar ${url}`);
    return resp.text();
  };

  for (const el of slots) {
    const name = el.getAttribute('data-partial');
    try {
      el.innerHTML = await loadPartial(name);
    } catch (e) {
      el.innerHTML = `<!-- Error cargando ${name}: ${e.message} -->`;
    }
  }

  // Avisa que ya están listos (útil para aplicar lógica de sesión)
  document.dispatchEvent(new CustomEvent('partials:loaded'));
})();
