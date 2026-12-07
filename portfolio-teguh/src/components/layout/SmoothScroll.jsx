import { useEffect } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { startSmoothScroll } from "../../lib/smooth-scroll";

/**
 * Mengaktifkan Lenis untuk halaman publik dan menampilkan garis progres scroll
 * tipis (2px) di tepi atas layar.
 */
export default function SmoothScroll() {
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });

  useEffect(() => startSmoothScroll(), []);

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-secondary dark:bg-primary"
      style={{ scaleX: reduceMotion ? scrollYProgress : progress }}
    />
  );
}
