import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight, MapPin, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { gallery } from "../data/gallery";
import Footer from "../components/ui/Footer";
import { getLenis } from "../lib/smooth-scroll";

// Desain: design-ref/public/Gallery.dc.html dan GalleryLightbox.dc.html.
// Pola span per 9 foto. 3 kolom (lg): pola penuh; 2 kolom: lebar dibatasi 2; HP: tanpa span.
const SPANS = [
  "sm:row-span-2",
  "",
  "",
  "sm:col-span-2",
  "",
  "",
  "sm:row-span-2",
  "sm:col-span-2",
  "sm:col-span-2 lg:col-span-3",
];

const pad = (n) => String(n).padStart(2, "0");

// Keterangan foto: lokasi dan tahun bila ada di data, selain itu judulnya.
const captionOf = (photo) => [photo.location, photo.year].filter(Boolean).join(" · ");

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
});

function Lightbox({ index, onClose, onPrev, onNext, onSelect }) {
  const photo = gallery[index];
  const closeRef = useRef(null);
  const caption = captionOf(photo);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`Foto ${pad(index + 1)} dari ${pad(gallery.length)}`}
      data-lenis-prevent
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[100] flex flex-col gap-4 bg-[#0e0e0f] px-4 py-4 text-[#e3e3e3] sm:gap-5 sm:px-8 sm:py-6"
    >
      <div className="flex items-center justify-between">
        <span className="text-sm tabular-nums text-[#bdc1c6]">
          <strong className="font-semibold text-white">{pad(index + 1)}</strong> / {pad(gallery.length)}
        </span>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#73b9ff]"
        >
          <X size={18} />
        </button>
      </div>

      <div className="flex min-h-0 flex-1 items-center gap-3 sm:gap-5">
        <button
          type="button"
          onClick={onPrev}
          aria-label="Foto sebelumnya"
          className="hidden h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] text-white transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#73b9ff] sm:flex"
        >
          <ChevronLeft size={20} />
        </button>

        <div className="relative flex h-full min-w-0 flex-1 items-center justify-center overflow-hidden rounded-[24px] bg-[#1e1f20]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.img
              key={photo.id}
              src={photo.image}
              alt={photo.title}
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.985 }}
              transition={{ duration: 0.25 }}
              className="max-h-full max-w-full object-contain"
            />
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={onNext}
          aria-label="Foto berikutnya"
          className="hidden h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] text-white transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#73b9ff] sm:flex"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
        <div className="flex items-end justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="text-lg font-bold text-white sm:text-xl">{photo.title}</span>
            {caption && (
              <span className="flex items-center gap-1.5 text-sm text-[#bdc1c6]">
                <MapPin size={14} className="text-[#73b9ff]" aria-hidden="true" />
                {caption}
              </span>
            )}
          </div>
          {/* Navigasi HP */}
          <div className="flex gap-2 sm:hidden">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Foto sebelumnya"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] text-white"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Foto berikutnya"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] text-white"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:px-1">
          {gallery.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(i)}
              aria-label={`Lihat ${item.title}`}
              aria-current={i === index}
              className={`h-[42px] w-14 shrink-0 overflow-hidden rounded-[10px] bg-[#2a2b2d] transition ${
                i === index ? "outline-2 outline-offset-2 outline-[#73b9ff]" : "opacity-55 hover:opacity-90"
              }`}
            >
              <img src={item.image} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default function Gallery() {
  const [activeIndex, setActiveIndex] = useState(null);
  const lastTriggerRef = useRef(null);

  const open = (index, event) => {
    lastTriggerRef.current = event.currentTarget;
    setActiveIndex(index);
  };

  const close = () => setActiveIndex(null);

  const step = useCallback(
    (delta) => setActiveIndex((current) => (current === null ? current : (current + delta + gallery.length) % gallery.length)),
    [],
  );

  // Esc menutup, panah kiri/kanan berpindah; scroll halaman dikunci selama lightbox terbuka.
  const isOpen = activeIndex !== null;
  useEffect(() => {
    if (!isOpen) return undefined;

    const onKey = (event) => {
      if (event.key === "Escape") setActiveIndex(null);
      if (event.key === "ArrowLeft") step(-1);
      if (event.key === "ArrowRight") step(1);
    };

    const trigger = lastTriggerRef.current;
    const lenis = getLenis();
    const rootStyle = document.documentElement.style;
    const previousOverflow = rootStyle.getPropertyValue("overflow");
    lenis?.stop();
    rootStyle.setProperty("overflow", "hidden");
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      rootStyle.setProperty("overflow", previousOverflow);
      lenis?.start();
      // Kembalikan fokus ke foto yang tadi dibuka.
      trigger?.focus({ preventScroll: true });
    };
  }, [isOpen, step]);

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* =========================================================
          BACK BUTTON
      ========================================================== */}

      <Link
        to="/#gallery"
        className="
          group fixed left-6 top-6 z-50
          inline-flex items-center gap-2
          rounded-full
          border border-border/70
          bg-background/70
          px-4 py-2.5
          text-sm font-medium
          text-muted-foreground
          shadow-lg
          backdrop-blur-xl
          transition-all duration-300
          hover:-translate-y-0.5
          hover:bg-secondary
          hover:text-foreground
        "
      >
        <ArrowLeft
          size={16}
          className="
            transition-transform duration-300
            group-hover:-translate-x-1
          "
        />

        <span>Back to Gallery</span>
      </Link>

      <div className="mx-auto flex max-w-[1120px] flex-col gap-12 px-6 pb-28 pt-28 sm:px-8 lg:gap-20 lg:pb-[140px] lg:pt-[152px]">
        {/* Header */}
        <motion.header {...fadeUp()} className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-4 lg:gap-5">
            <span className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#4e7a8c] dark:text-[#8fb3c2]">
              Gallery
            </span>
            <h1 className="text-[40px] font-bold leading-[1.05] tracking-[-0.04em] sm:text-5xl lg:text-[60px]">
              Moments <span className="text-[#9aa0a6]">&amp; memories.</span>
            </h1>
            <p className="max-w-[520px] text-base leading-relaxed text-muted-foreground sm:text-lg">
              Dokumentasi dan momen dari tempat yang pernah saya kunjungi.
            </p>
          </div>
          <span className="text-sm text-[#80868b]">{gallery.length} foto</span>
        </motion.header>

        {/* Grid foto */}
        <section
          aria-label="Foto"
          className="grid auto-rows-[220px] grid-cols-1 gap-3 sm:grid-flow-dense sm:auto-rows-[200px] sm:grid-cols-2 sm:gap-4 lg:auto-rows-[240px] lg:grid-cols-3"
        >
          {gallery.map((photo, index) => {
            const caption = captionOf(photo) || photo.title;

            return (
              <motion.button
                key={photo.id}
                type="button"
                {...fadeUp(0.06 + (index % 9) * 0.04)}
                onClick={(event) => open(index, event)}
                aria-label={`Buka ${photo.title}`}
                className={`group relative overflow-hidden rounded-[20px] bg-card text-left outline-none focus-visible:ring-2 focus-visible:ring-sidebar-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                  SPANS[index % SPANS.length]
                }`}
              >
                <img
                  src={photo.image}
                  alt=""
                  loading={index < 3 ? "eager" : "lazy"}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-b from-transparent to-black/65 px-5 pb-[18px] pt-10 text-sm font-semibold text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                  {caption} · {pad(index + 1)}
                </span>
              </motion.button>
            );
          })}
        </section>
      </div>

      <AnimatePresence>
        {isOpen && (
          <Lightbox
            index={activeIndex}
            onClose={close}
            onPrev={() => step(-1)}
            onNext={() => step(1)}
            onSelect={setActiveIndex}
          />
        )}
      </AnimatePresence>

      <div className="border-t border-border" />

      {/* =====================================================
          FOOTER
      ====================================================== */}

      <Footer />
    </main>
  );
}
