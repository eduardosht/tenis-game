let pending: Promise<NonNullable<Window["Colyseus"]>> | undefined;

/** The menu and offline training do not need the multiplayer SDK. */
export function loadColyseus() {
  if (window.Colyseus) return Promise.resolve(window.Colyseus);
  if (pending) return pending;
  pending = new Promise<NonNullable<Window["Colyseus"]>>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "/vendor/colyseus-sdk-0.18.10.js";
    const fail = () => {
      pending = undefined;
      script.remove();
      reject(new Error("Falha ao carregar o cliente multiplayer."));
    };
    script.onload = () => window.Colyseus ? resolve(window.Colyseus) : fail();
    script.onerror = fail;
    document.head.append(script);
  });
  return pending;
}
