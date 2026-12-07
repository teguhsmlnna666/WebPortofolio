import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";

/**
 * VinylProfileCard
 * Diadaptasi dari "Vinyl Album Card" (Great UI, MIT License — Saurabh Sharma)
 * untuk proyek ini: JSX (bukan TS), motion/react (bukan framer-motion),
 * mengikuti tema lewat varian `dark:` Tailwind, dan ukurannya responsif.
 *
 * - Desktop: hover → piringan hitam keluar ke kanan dan berputar.
 * - HP / layar sentuh: tap untuk membuka/menutup.
 * - Ukuran mengikuti --vinyl-size (prop `size`, nilai CSS), jadi pas di kolom hero dari 360px sampai 1440px.
 */

// Jarak cincin alur piringan, dalam persen dari diameter (supaya ikut skala).
const GROOVES = [1.5, 3, 5.5, 8, 11, 14, 17, 21, 25, 29, 33];

export default function VinylProfileCard({
  coverImage = "/images/profil.jpg",
  labelImage,
  title = "Teguh Esa Maulanna",
  meta = ["Informatics", "Universitas Andalas", "2024"],
  size = "clamp(13rem,26vw,21rem)",
  showCaption = true,
  className = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const label = labelImage ?? coverImage;

  const spring = reduceMotion ? { duration: 0 } : undefined;

  return (
    <div
      className={`group relative select-none ${className}`}
      style={{ "--vinyl-size": size, width: "calc(var(--vinyl-size) * 1.45)" }}
      // Mouse: buka saat hover. Sentuhan/pena: buka-tutup saat diketuk.
      onPointerEnter={(e) => e.pointerType === "mouse" && setIsOpen(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setIsOpen(false)}
      onPointerUp={(e) => e.pointerType !== "mouse" && setIsOpen((v) => !v)}
    >
      <div
        className="relative"
        style={{ width: "var(--vinyl-size)", height: "var(--vinyl-size)" }}
      >
        {/* Piringan hitam */}
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 overflow-hidden rounded-full border border-neutral-800 bg-[#0f0f0f] shadow-2xl dark:bg-[#e5e5e5] dark:bg-gradient-to-tr dark:from-cyan-400/10 dark:via-pink-400/10 dark:to-yellow-400/10"
          initial={false}
          animate={{
            x: isOpen ? "45%" : "12%",
            rotate: isOpen ? 180 : 0,
          }}
          transition={spring ?? { type: "spring", stiffness: 80, damping: 15, mass: 1 }}
        >
          {GROOVES.map((inset, i) => (
            <div
              key={inset}
              className={`absolute rounded-full border ${
                i % 2 ? "border-[#111]" : "border-[#1d1d1d]"
              } dark:border-white/20`}
              style={{ inset: `${inset}%` }}
            />
          ))}

          {/* Label tengah */}
          <div className="absolute left-1/2 top-1/2 flex h-1/3 w-1/3 -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full bg-white">
            <img src={label} alt="" decoding="async" className="absolute inset-0 h-full w-full scale-[1.05] object-cover" />
            <div className="z-10 h-[10%] w-[10%] rounded-full bg-[#0f0f0f] ring-1 ring-black/50" />
            <div className="absolute inset-0 rounded-full ring-2 ring-black/20" />
          </div>

          {/* Kilau */}
          <div className="pointer-events-none absolute inset-0 rotate-45 bg-gradient-to-tr from-transparent via-white/10 to-transparent mix-blend-overlay dark:from-cyan-400/30 dark:via-pink-400/30 dark:to-yellow-400/30" />
          <div className="pointer-events-none absolute inset-0 -rotate-45 bg-gradient-to-br from-transparent via-white/5 to-transparent mix-blend-overlay dark:from-cyan-400/20 dark:via-pink-400/20 dark:to-yellow-400/20" />
        </motion.div>

        {/* Sampul (foto) */}
        <motion.div
          className="absolute inset-0 z-10 overflow-hidden rounded-2xl border border-border shadow-2xl"
          initial={false}
          animate={{
            rotate: isOpen ? -4 : 0,
            scale: isOpen ? 0.98 : 1,
            x: isOpen ? "-6%" : "0%",
          }}
          transition={spring ?? { type: "spring", stiffness: 150, damping: 20 }}
        >
          <img
            src={coverImage}
            alt={title}
            fetchPriority="high"
            className="absolute inset-0 h-full w-full scale-[1.05] object-cover"
          />
        </motion.div>
      </div>

      {/* Keterangan, gaya "judul album" */}
      {showCaption ? (
        <div className="relative z-10 mt-3 sm:mt-6" style={{ width: "calc(var(--vinyl-size) * 1.45)" }}>
          <h3 className="text-base font-bold tracking-tight text-foreground sm:text-2xl">{title}</h3>
          <p className="mt-0.5 text-xs font-medium text-muted-foreground sm:mt-1 sm:text-base">
            {meta.join(" • ")}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground/80 sm:hidden">Ketuk foto untuk memutar ▸</p>
        </div>
      ) : (
        <p className="relative z-10 mt-3 text-[11px] text-muted-foreground/80 sm:hidden">Ketuk foto untuk memutar ▸</p>
      )}
    </div>
  );
}
