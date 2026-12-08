// Diadaptasi dari beui.dev/components/motion/select (Morph Select) ke JSX.
// Perubahan: warna memakai token situs (tanpa ungu), radius trigger/panel bisa diatur,
// dan tombol panah atas/bawah berpindah antar opsi.

import { Check, ChevronDown } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { cn } from "../../lib/utils";

// Morph bersama: kotak trigger membesar menjadi panel dan kembali, satu permukaan.
const MORPH = { type: "spring", duration: 0.5, bounce: 0.22 };
// Trigger dan header panel memakai baris yang sama supaya morph mulus.
const ROW = "flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-sm";

const LIST = {
  hidden: {},
  show: { transition: { staggerChildren: 0.035, delayChildren: 0.08 } },
};
const ITEM = {
  hidden: { opacity: 0, y: -6, filter: "blur(3px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)" },
};

const MorphContext = createContext(null);

function useMorphContext(component) {
  const ctx = useContext(MorphContext);
  if (!ctx) throw new Error(`${component} must be used within <MorphSelect>`);
  return ctx;
}

/**
 * Select yang trigger-nya berubah bentuk menjadi panel lewat layoutId bersama:
 * bukan dropdown terpisah yang muncul, tapi trigger itu sendiri yang membesar.
 */
export function MorphSelect({
  id,
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  triggerRadius = 12,
  panelRadius = 12,
  className,
  children,
}) {
  const reduce = useReducedMotion() ?? false;
  const baseId = useId();
  const rootRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [internal, setInternal] = useState(defaultValue);
  // Dihitung per referensi: item dirender dua kali (registrar tersembunyi + panel),
  // label baru dibuang setelah semua salinannya hilang.
  const [labels, setLabels] = useState(() => new Map());
  const [placeholder, setPlaceholder] = useState("Pilih");

  const controlled = value !== undefined;
  const current = controlled ? value : internal;

  const select = useCallback(
    (next) => {
      if (!controlled) setInternal(next);
      onValueChange?.(next);
      setOpen(false);
    },
    [controlled, onValueChange],
  );

  const register = useCallback((v, label) => {
    setLabels((m) => {
      const next = new Map(m);
      next.set(v, { label, count: (m.get(v)?.count ?? 0) + 1 });
      return next;
    });
  }, []);

  const unregister = useCallback((v) => {
    setLabels((m) => {
      const entry = m.get(v);
      if (!entry) return m;
      const next = new Map(m);
      if (entry.count <= 1) next.delete(v);
      else next.set(v, { label: entry.label, count: entry.count - 1 });
      return next;
    });
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      // Panah atas/bawah berpindah antar opsi di panel.
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        const options = [...(rootRef.current?.querySelectorAll('[role="listbox"] [role="option"]:not(:disabled)') ?? [])];
        if (!options.length) return;
        e.preventDefault();
        const index = options.indexOf(document.activeElement);
        const step = e.key === "ArrowDown" ? 1 : -1;
        const nextIndex = index === -1 ? (step === 1 ? 0 : options.length - 1) : (index + step + options.length) % options.length;
        options[nextIndex].focus();
      }
    };
    const onPointer = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const ctx = useMemo(
    () => ({
      value: current,
      open,
      setOpen,
      select,
      register,
      unregister,
      labelFor: (v) => (v === undefined ? undefined : labels.get(v)?.label),
      placeholder,
      setPlaceholder,
      reduce,
      layoutId: `${baseId}-surface`,
      triggerId: id ?? `${baseId}-trigger`,
      listId: `${baseId}-list`,
      disabled,
      triggerRadius,
      panelRadius,
    }),
    [current, open, select, register, unregister, labels, placeholder, reduce, baseId, id, disabled, triggerRadius, panelRadius],
  );

  return (
    <MorphContext.Provider value={ctx}>
      <div ref={rootRef} className={cn("relative", open && "z-40", className)}>
        {children}
      </div>
    </MorphContext.Provider>
  );
}

export function MorphSelectValue({ placeholder, className }) {
  const { setPlaceholder, labelFor, value } = useMorphContext("MorphSelectValue");
  // Placeholder dibagikan supaya header panel (dirender oleh content) sama.
  useEffect(() => {
    if (placeholder) setPlaceholder(placeholder);
  }, [placeholder, setPlaceholder]);
  const label = labelFor(value);
  return (
    <span className={cn(label ? "text-foreground" : "text-muted-foreground", className)}>
      {label ?? placeholder ?? "Pilih"}
    </span>
  );
}

export function MorphSelectTrigger({ prefix, className, children, ...rest }) {
  // id trigger diatur lewat <MorphSelect id>; jangan ditimpa dari sini.
  delete rest.id;
  const ctx = useMorphContext("MorphSelectTrigger");
  return (
    <>
      {/* Pengukur tak terlihat menahan tinggi saat tertutup (permukaan morph absolut,
          jadi tata letak di sekitarnya tidak bergeser). */}
      <div aria-hidden inert className={cn(ROW, "invisible border border-transparent", className)}>
        <span className="min-w-0 truncate">
          {prefix}
          {children}
        </span>
        <ChevronDown className="h-4 w-4" />
      </div>

      <AnimatePresence initial={false} mode="popLayout">
        {!ctx.open ? (
          <motion.button
            key="trigger"
            layoutId={ctx.layoutId}
            type="button"
            id={ctx.triggerId}
            disabled={ctx.disabled}
            aria-haspopup="listbox"
            aria-expanded={ctx.open}
            aria-controls={ctx.listId}
            onClick={() => ctx.setOpen(true)}
            transition={ctx.reduce ? { duration: 0 } : MORPH}
            style={{ borderRadius: ctx.triggerRadius }}
            className={cn(
              ROW,
              "absolute inset-x-0 top-0 z-10 border border-border/35 bg-background text-foreground outline-none transition-colors",
              "hover:border-sidebar-primary/60 focus-visible:border-sidebar-primary focus-visible:ring-2 focus-visible:ring-sidebar-primary/20",
              "disabled:pointer-events-none disabled:opacity-50",
              className,
            )}
            {...rest}
          >
            <motion.span layout="position" className="min-w-0 truncate">
              {prefix}
              {children}
            </motion.span>
            <motion.span layout="position" className="text-muted-foreground">
              <ChevronDown className="h-4 w-4" />
            </motion.span>
          </motion.button>
        ) : null}
      </AnimatePresence>
    </>
  );
}

export function MorphSelectContent({ prefix, className, children }) {
  const ctx = useMorphContext("MorphSelectContent");
  const label = ctx.labelFor(ctx.value);
  const headerRef = useRef(null);

  // Fokus pindah ke panel saat terbuka supaya keyboard langsung bisa dipakai.
  useEffect(() => {
    if (ctx.open) headerRef.current?.focus({ preventScroll: true });
  }, [ctx.open]);

  return (
    <>
      {/* Selalu terpasang dan tersembunyi: menjaga registrasi label item saat
          tertutup, supaya trigger menampilkan nilai terpilih sebelum dibuka. */}
      <div className="hidden">{children}</div>

      <AnimatePresence initial={false} mode="popLayout">
        {ctx.open ? (
          <motion.div
            key="panel"
            layoutId={ctx.layoutId}
            id={ctx.listId}
            role="listbox"
            aria-labelledby={ctx.triggerId}
            transition={ctx.reduce ? { duration: 0 } : MORPH}
            style={{ borderRadius: ctx.panelRadius }}
            className={cn(
              "absolute inset-x-0 top-0 z-30 overflow-hidden border border-sidebar-primary/40 bg-background shadow-lg",
              className,
            )}
          >
            {/* Header meniru trigger (morph berkelanjutan) dan menutup panel saat diklik. */}
            <motion.button
              ref={headerRef}
              type="button"
              layout="position"
              aria-expanded
              onClick={() => {
                ctx.setOpen(false);
                // Kembalikan fokus ke trigger setelah ia muncul lagi.
                requestAnimationFrame(() => document.getElementById(ctx.triggerId)?.focus());
              }}
              className={cn(ROW, "outline-none")}
            >
              <span className={cn("min-w-0 truncate", label ? "text-foreground" : "text-muted-foreground")}>
                {prefix}
                {label ?? ctx.placeholder}
              </span>
              <motion.span
                animate={{ rotate: 180 }}
                transition={ctx.reduce ? { duration: 0 } : MORPH}
                className="text-muted-foreground"
              >
                <ChevronDown className="h-4 w-4" />
              </motion.span>
            </motion.button>

            <div className="h-px bg-sidebar-border" />

            <motion.ul
              initial="hidden"
              animate="show"
              variants={ctx.reduce ? undefined : LIST}
              className="max-h-72 overflow-y-auto p-1"
            >
              {children}
            </motion.ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

export function MorphSelectItem({ value, disabled = false, className, children }) {
  const ctx = useMorphContext("MorphSelectItem");
  const { register, unregister } = ctx;
  const selected = ctx.value === value;
  const label = typeof children === "string" ? children : value;

  useLayoutEffect(() => {
    register(value, label);
    return () => unregister(value);
  }, [register, unregister, value, label]);

  return (
    <motion.li variants={ctx.reduce ? undefined : ITEM}>
      <button
        type="button"
        role="option"
        aria-selected={selected}
        disabled={disabled}
        onClick={() => {
          ctx.select(value);
          requestAnimationFrame(() => document.getElementById(ctx.triggerId)?.focus());
        }}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm outline-none transition-colors",
          selected
            ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
            : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground focus-visible:bg-sidebar-accent/60 focus-visible:text-foreground",
          "disabled:pointer-events-none disabled:opacity-50",
          className,
        )}
      >
        {children}
        {selected ? <Check className="h-3.5 w-3.5 shrink-0" /> : null}
      </button>
    </motion.li>
  );
}

export default MorphSelect;
