import { lazy } from "react";

const RELOAD_KEY = "chunk_reload_at";
const RETRY_AFTER_MS = 10_000;

/**
 * Seperti React.lazy, tetapi tahan terhadap deploy baru.
 * Setelah deploy, file JS versi lama hilang dari server. Tab yang masih memakai
 * versi lama gagal memuat halaman, jadi halaman dimuat ulang sekali untuk
 * mengambil versi terbaru. Bila tetap gagal, error diteruskan ke PageErrorBoundary.
 */
export function lazyPage(load) {
  return lazy(() =>
    load().catch((error) => {
      let lastReload;

      try {
        lastReload = Number(sessionStorage.getItem(RELOAD_KEY)) || 0;
        if (Date.now() - lastReload < RETRY_AFTER_MS) throw error;
        sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
      } catch {
        // Baru saja dimuat ulang, atau sessionStorage diblokir: jangan mengulang terus.
        throw error;
      }

      window.location.reload();
      // Biarkan spinner tampil sampai halaman selesai dimuat ulang.
      return new Promise(() => {});
    }),
  );
}
