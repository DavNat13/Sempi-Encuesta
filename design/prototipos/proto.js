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
    const poner = () => { salida.textContent = t.value.length + " de " + t.dataset.max + " caracteres"; };
    t.addEventListener("input", poner); poner();
  });

  // Pregunta condicional: P23 = Sí abre el paso 5. Pasar a No pide confirmar antes de descartar.
  const condicional = document.querySelector("[data-condicional]");
  if (condicional) {
    const bloque = document.querySelector("[data-bloque-si]");
    const estado = document.querySelector("[data-estado-paso]");
    const confirma = document.querySelector("[data-confirma]");
    const radios = [...document.querySelectorAll("input[name='p23']")];
    const si = radios.find((r) => r.value === "si");
    const no = radios.find((r) => r.value === "no");
    const poner = (abierto) => {
      bloque.hidden = !abierto; confirma.hidden = true;
      estado.textContent = abierto ? "Se abrió el paso 5, preguntas 24 a 33." : "Se cerró el paso 5 y se descartaron sus respuestas.";
    };
    const hayDatos = () => [...bloque.querySelectorAll("textarea")].some((t) => t.value.trim());
    si.addEventListener("change", () => poner(true));
    no.addEventListener("change", () => {
      if (!hayDatos()) return poner(false);
      si.checked = true; confirma.hidden = false; confirma.querySelector("button").focus();
    });
    confirma.querySelector("[data-descartar]").addEventListener("click", () => {
      bloque.querySelectorAll("textarea").forEach((t) => { t.value = ""; });
      no.checked = true; poner(false); no.focus();
    });
    confirma.querySelector("[data-mantener]").addEventListener("click", () => { confirma.hidden = true; si.focus(); });
  }

  // Grabadora: selector de estados de la maqueta + cronómetro de ejemplo
  const estados = [...document.querySelectorAll("[data-estado]")];
  if (estados.length) {
    const botones = [...document.querySelectorAll("[data-ir]")];
    const ir = (nombre, mover) => {
      estados.forEach((s) => { s.hidden = s.dataset.estado !== nombre; });
      botones.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.ir === nombre)));
      if (!mover) return;
      // El foco pasa al botón principal del estado nuevo, o al título del estado si no tiene botón
      const act = estados.find((s) => !s.hidden);
      (act.querySelector("button, .grabadora__estado") || act).focus();
    };
    botones.forEach((b) => b.addEventListener("click", () => ir(b.dataset.ir, true)));
    ir(location.hash.slice(1) || "reposo");
    const reloj = document.querySelector("[data-reloj]");
    let seg = 47;
    if (reloj) setInterval(() => {
      seg = (seg + 1) % 300;
      reloj.textContent = Math.floor(seg / 60) + ":" + String(seg % 60).padStart(2, "0");
    }, 1000);
  }
})();
