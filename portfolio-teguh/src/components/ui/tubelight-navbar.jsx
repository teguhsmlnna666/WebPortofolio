import { motion } from "motion/react";

// Efek "tubelight" dari komponen Tubelight Navbar (21st.dev), diadaptasi:
// - JSX + `motion/react` (bukan TS + framer-motion, tanpa shadcn `cn`).
// - Hanya lampunya; tata letak navbar tetap milik pemakai.
// Taruh di dalam item nav yang `relative` dan sedang aktif. `layoutId` yang sama
// membuat lampu meluncur dari item lama ke item baru.
export function TubelightLamp({ layoutId = "tubelight-lamp", className = "" }) {
  return (
    <motion.span
      layoutId={layoutId}
      aria-hidden="true"
      initial={false}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className={`pointer-events-none absolute -inset-x-4 -inset-y-2 -z-10 rounded-full bg-secondary/10 dark:bg-primary/5 ${className}`}
    >
      <span className="absolute -top-2 left-1/2 h-1 w-8 -translate-x-1/2 rounded-t-full bg-secondary dark:bg-primary">
        <span className="absolute -left-2 -top-2 h-6 w-12 rounded-full bg-secondary/20 blur-md dark:bg-primary/20" />
        <span className="absolute -top-1 h-6 w-8 rounded-full bg-secondary/20 blur-md dark:bg-primary/20" />
        <span className="absolute left-2 top-0 h-4 w-4 rounded-full bg-secondary/20 blur-sm dark:bg-primary/20" />
      </span>
    </motion.span>
  );
}
