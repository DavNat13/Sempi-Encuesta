/* JS mínimo de los prototipos: solo alterna estados, sin datos reales ni envíos. */
(function () {
  // Portada: los botones de sección se habilitan con ambas casillas
  const form = document.querySelector("[data-consent]");
  if (form) {
    const cajas = [...form.querySelectorAll("[data-acepta]")];
    const botones = [...form.querySelectorAll("[data-seccion]")];
    const ayuda = form.querySelector("[data-ayuda]");
    const actualizar = () => {
      const listo = cajas.every((c) => c.checked);
      botones.forEach((b) => b.setAttribute("aria-disabled", String(!listo)));
      ayuda.toggleAttribute("data-listo", listo);
      ayuda.lastElementChild.textContent = listo
        ? "Listo. Elige la sección que te corresponde."
        : "Marca las dos casillas para continuar.";
      ayuda.firstElementChild.className = "i " + (listo ? "i-ok" : "i-candado");
    };
    cajas.forEach((c) => c.addEventListener("change", actualizar));
    botones.forEach((b) => b.addEventListener("click", (e) => {
      if (b.getAttribute("aria-disabled") === "true") e.preventDefault();
    }));
    actualizar();
  }

  // Contador discreto de caracteres
  document.querySelectorAll("textarea[data-max]").forEach((t) => {
    const salida = document.getElementById(t.dataset.contador);
    const poner = () => { salida.textContent = t.value.length + " / " + t.dataset.max; };
    t.addEventListener("input", poner); poner();
  });

  // Pregunta condicional: P23 = Sí muestra el paso 5
  const condicional = document.querySelector("[data-condicional]");
  if (condicional) {
    const bloque = document.querySelector("[data-bloque-si]");
    document.querySelectorAll("input[name='p23']").forEach((r) =>
      r.addEventListener("change", () => { bloque.hidden = r.value !== "si"; }));
  }

  // Grabadora: selector de estados de la maqueta + cronómetro de ejemplo
  const estados = [...document.querySelectorAll("[data-estado]")];
  if (estados.length) {
    const botones = [...document.querySelectorAll("[data-ir]")];
    const ir = (nombre) => {
      estados.forEach((s) => { s.hidden = s.dataset.estado !== nombre; });
      botones.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.ir === nombre)));
    };
    botones.forEach((b) => b.addEventListener("click", () => ir(b.dataset.ir)));
    ir(location.hash.slice(1) || "reposo");
    const reloj = document.querySelector("[data-reloj]");
    let seg = 47;
    if (reloj) setInterval(() => {
      seg = (seg + 1) % 300;
      reloj.textContent = Math.floor(seg / 60) + ":" + String(seg % 60).padStart(2, "0");
    }, 1000);
  }
})();
