// Uso sem internet: registra o service worker e avisa quando há versão nova.
import { avisar } from "../componentes/aviso.js";

export const registrarOffline = async () => {
  if (!("serviceWorker" in navigator) || !location.protocol.startsWith("http")) return;
  const jaControlado = Boolean(navigator.serviceWorker.controller);
  try {
    const registro = await navigator.serviceWorker.register("sw.js");
    registro.addEventListener("updatefound", () => registro.installing?.addEventListener("statechange", e => {
      if (e.target.state !== "activated" || !jaControlado) return;
      avisar("Há uma versão nova do app.", { rotulo: "Atualizar", fazer: () => location.reload() });
    }));
  } catch {
    // Sem service worker o app funciona, só não abre sem internet.
  }
};
