// Mueve el audio a un segundo concreto. Si el navegador no conoce la duración
// (webm de MediaRecorder), primero se salta al final para que la calcule y luego se vuelve al objetivo.
export function buscarAudio(el: HTMLAudioElement, objetivo: number): void {
  if (Number.isFinite(el.duration)) {
    el.currentTime = objetivo;
    return;
  }
  el.addEventListener(
    "durationchange",
    () => {
      el.currentTime = objetivo;
    },
    { once: true },
  );
  el.currentTime = 1e101;
}
