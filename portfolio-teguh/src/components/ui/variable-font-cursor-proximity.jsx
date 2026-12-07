import { useEffect, useMemo, useRef } from "react";

/**
 * VariableFontCursorProximity
 * Diadaptasi dari komponen "Variable Font Cursor Proximity" (pola fancycomponents/21st.dev)
 * untuk proyek ini: JSX (bukan TS), tanpa shadcn `cn`, tanpa re-render per gerakan mouse
 * (gaya huruf diubah langsung lewat ref di dalam requestAnimationFrame).
 *
 * Tiap huruf berubah dari `fromFontVariationSettings` ke `toFontVariationSettings`
 * sesuai jaraknya ke kursor di dalam `containerRef`. Font yang dipakai harus variable font
 * dengan sumbu yang disebut (mis. 'wght').
 *
 * - falloff: "linear" | "exponential" | "gaussian"
 * - Mati otomatis di perangkat sentuh dan saat prefers-reduced-motion.
 */

const parseSettings = (settings) =>
  new Map(
    settings
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const [axis, value] = part.split(/\s+/);
        return [axis.replace(/['"]/g, ""), parseFloat(value)];
      }),
  );

const FALLOFF = {
  linear: (d, r) => Math.max(0, 1 - d / r),
  exponential: (d, r) => Math.max(0, 1 - d / r) ** 2,
  gaussian: (d, r) => Math.exp(-((d / (r / 2)) ** 2) / 2),
};

export function VariableFontCursorProximity({
  children,
  fromFontVariationSettings,
  toFontVariationSettings,
  containerRef,
  radius = 50,
  falloff = "linear",
  className = "",
  ...props
}) {
  const text = String(children);
  const letterRefs = useRef([]);

  const axes = useMemo(() => {
    const from = parseSettings(fromFontVariationSettings);
    const to = parseSettings(toFontVariationSettings);
    return [...from.entries()].map(([axis, fromValue]) => ({
      axis,
      from: fromValue,
      to: to.get(axis) ?? fromValue,
    }));
  }, [fromFontVariationSettings, toFontVariationSettings]);

  useEffect(() => {
    const container = containerRef?.current;
    const letters = letterRefs.current.filter(Boolean);
    const settingsAt = (t) => axes.map(({ axis, from, to }) => `'${axis}' ${from + (to - from) * t}`).join(", ");
    const reset = () => letters.forEach((el) => (el.style.fontVariationSettings = settingsAt(0)));

    reset();

    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!container || !canHover || reduceMotion) return undefined;

    const curve = FALLOFF[falloff] ?? FALLOFF.linear;
    let frame = 0;
    let pointer = null;

    const update = () => {
      frame = 0;
      if (!pointer) return reset();
      letters.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const dx = pointer.x - (rect.left + rect.width / 2);
        const dy = pointer.y - (rect.top + rect.height / 2);
        const t = Math.min(1, Math.max(0, curve(Math.hypot(dx, dy), radius)));
        el.style.fontVariationSettings = settingsAt(t);
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onMove = (event) => {
      pointer = { x: event.clientX, y: event.clientY };
      schedule();
    };
    const onLeave = () => {
      pointer = null;
      schedule();
    };

    container.addEventListener("pointermove", onMove);
    container.addEventListener("pointerleave", onLeave);
    return () => {
      container.removeEventListener("pointermove", onMove);
      container.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
    };
  }, [axes, containerRef, falloff, radius]);

  let index = 0;
  const words = text.split(" ");

  return (
    <span className={className} {...props}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wordIndex) => (
          <span key={wordIndex}>
            <span className="inline-block whitespace-nowrap">
              {[...word].map((letter) => {
                const i = index++;
                return (
                  <span key={i} ref={(el) => (letterRefs.current[i] = el)} className="inline-block">
                    {letter}
                  </span>
                );
              })}
            </span>
            {wordIndex < words.length - 1 && " "}
          </span>
        ))}
      </span>
    </span>
  );
}

export default VariableFontCursorProximity;
