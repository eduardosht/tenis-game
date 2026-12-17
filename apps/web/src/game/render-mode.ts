/** Lower rendering cost only in the local E2E server. Production never sets this flag. */
export const isE2EFastRender = import.meta.env.VITE_E2E_FAST_RENDER === "1";
