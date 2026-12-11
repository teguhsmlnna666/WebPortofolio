import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { UserRound } from "lucide-react";

/*
 * Avatar picker (adaptasi "Avatar Picker", tanpa shadcn).
 * - Avatar terpilih memenuhi seluruh piringan bulat; saat diganti, foto lama memudar
 *   dan foto baru muncul dengan zoom halus (crossfade, tanpa putaran).
 * - Kartu bergaya material kaca iOS: polos, tembus pandang, tanpa warna.
 *
 * avatars: [{ id, src?, alt, from?, to? }]
 *   src kosong -> placeholder gradien (from/to) dengan ikon orang.
 */
const PLACEHOLDER_GRADIENTS = [
  ["#8900ff", "#00c2ff"],
  ["#00c2ff", "#1a73e8"],
  ["#73b9ff", "#8900ff"],
  ["#1f1f1f", "#8900ff"],
];

const discVariants = {
  initial: { y: 20, opacity: 0 },
  animate: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 200, damping: 20 } },
};

const listVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.2 } },
};

const itemVariants = {
  initial: { y: 16, opacity: 0 },
  animate: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 300, damping: 20 } },
};

function AvatarFace({ avatar, index, iconClassName }) {
  if (avatar.src) {
    return (
      <img
        src={avatar.src}
        alt=""
        draggable="false"
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover"
      />
    );
  }
  const [from, to] = PLACEHOLDER_GRADIENTS[index % PLACEHOLDER_GRADIENTS.length];
  return (
    <span
      className="flex h-full w-full items-center justify-center"
      style={{ background: `linear-gradient(135deg, ${avatar.from ?? from}, ${avatar.to ?? to})` }}
    >
      <UserRound className={`text-white/85 ${iconClassName}`} strokeWidth={1.5} />
    </span>
  );
}

export function AvatarPicker({ avatars, name, caption = "Pilih avatar", className = "" }) {
  const [selected, setSelected] = useState(0);
  const reduceMotion = useReducedMotion();
  const current = avatars[selected];

  const select = (index) => {
    if (index === selected) return;
    setSelected(index);
  };

  return (
    <motion.div
      initial="initial"
      whileInView="animate"
      viewport={{ once: true, amount: 0.3 }}
      className={`relative isolate flex flex-col justify-center gap-4 overflow-hidden rounded-[28px] border border-black/[0.06] bg-white/60 p-4 shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_10px_30px_rgba(0,0,0,0.08),0_1px_3px_rgba(0,0,0,0.05)] backdrop-blur-2xl backdrop-saturate-[1.8] max-lg:short:gap-3 max-lg:short:p-3 sm:p-6 lg:items-center lg:gap-6 lg:rounded-[32px] lg:p-8 dark:border-white/10 dark:bg-[#1c1c1e]/70 dark:shadow-[0_1px_0_rgba(255,255,255,0.08)_inset,0_10px_30px_rgba(0,0,0,0.45)] ${className}`}
    >
        <div className="relative flex items-center gap-4 sm:gap-6 lg:w-full lg:flex-col lg:gap-5">
          {/* Piringan */}
          <motion.div
            variants={discVariants}
            className="relative aspect-square w-[clamp(6.5rem,30vw,8.5rem)] max-lg:short:w-24 shrink-0 overflow-hidden rounded-full border-4 border-white bg-black/[0.04] shadow-[0_8px_24px_rgba(0,0,0,0.12)] sm:w-44 lg:w-[min(20rem,80%,calc(100svh-26rem))] dark:border-white/10 dark:bg-white/[0.06]"
          >
            <AnimatePresence initial={false}>
              <motion.div
                key={current.id}
                className="absolute inset-0"
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduceMotion ? 0.2 : 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <AvatarFace avatar={current} index={selected} iconClassName="h-[42%] w-[42%]" />
              </motion.div>
            </AnimatePresence>
            <span className="sr-only">{current.alt}</span>
          </motion.div>

          {/* Nama */}
          <motion.div variants={itemVariants} className="min-w-0 lg:text-center">
            <p className="text-lg font-bold leading-tight sm:text-xl lg:text-2xl">{name}</p>
            <p className="mt-1 text-[13px] text-muted-foreground lg:text-sm">{caption}</p>
          </motion.div>
        </div>

        {/* Pilihan avatar */}
        <motion.div
          variants={listVariants}
          role="group"
          aria-label="Pilihan avatar"
          className="relative flex justify-center gap-3 lg:gap-4"
        >
          {avatars.map((avatar, index) => {
            const active = index === selected;
            return (
              <motion.button
                key={avatar.id}
                type="button"
                variants={itemVariants}
                whileHover={{ y: -2, transition: { duration: 0.2 } }}
                whileTap={{ y: 0, scale: 0.96 }}
                onClick={() => select(index)}
                aria-label={`Pilih ${avatar.alt}`}
                aria-pressed={active}
                className="relative h-10 w-10 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#0a84ff] lg:h-12 lg:w-12"
              >
                <span className="block h-full w-full overflow-hidden rounded-full border-2 border-white dark:border-white/10">
                  <AvatarFace avatar={avatar} index={index} iconClassName="h-[55%] w-[55%]" />
                </span>
                {active && (
                  <motion.span
                    layoutId="about-avatar-ring"
                    className="pointer-events-none absolute -inset-1 rounded-full ring-2 ring-foreground/70"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </motion.button>
            );
          })}
        </motion.div>
    </motion.div>
  );
}

export default AvatarPicker;
