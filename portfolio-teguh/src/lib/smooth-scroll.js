import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Tinggi navbar (h-20). Dipakai sebagai offset saat scroll ke section.
export const NAVBAR_OFFSET = 80;

let lenis = null;

export const getLenis = () => lenis;

/**
 * Smooth scroll Lenis, digerakkan oleh ticker GSAP supaya ScrollTrigger selalu sinkron.
 * Tidak aktif bila pengguna memilih "kurangi gerakan". Di layar sentuh Lenis membiarkan
 * scroll bawaan (syncTouch: false), jadi tetap ringan di HP.
 * Mengembalikan fungsi untuk mematikannya.
 */
export function startSmoothScroll() {
  if (lenis || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return () => {};
  }

  lenis = new Lenis({
    duration: 1.1,
    easing: (t) => 1 - Math.pow(1 - t, 3),
    anchors: { offset: -NAVBAR_OFFSET },
  });

  lenis.on("scroll", ScrollTrigger.update);
  const tick = (time) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  return () => {
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  };
}

/** Scroll ke posisi Y (px). Halus lewat Lenis bila aktif, selain itu scroll bawaan. */
export function scrollToY(y, { immediate = false } = {}) {
  if (lenis) {
    // Ukuran halaman di-cache Lenis; segarkan dulu supaya tujuan tidak terpotong
    // oleh tinggi halaman sebelumnya (mis. setelah pindah dari /gallery ke /#gallery).
    lenis.resize();
    lenis.scrollTo(y, { immediate, force: true });
    return;
  }
  window.scrollTo({ top: y, behavior: immediate ? "instant" : "smooth" });
}
