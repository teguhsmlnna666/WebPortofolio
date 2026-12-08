import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Expand, GalleryHorizontalEnd, Layers, Shuffle, X } from "lucide-react";
import { getLenis } from "../../lib/smooth-scroll";
import "./draggable-photo-stack.css";

/*
 * Tumpukan foto yang bisa diseret (adaptasi "Draggable Kinetic Photo Stack").
 * - Mode "stack": seret kartu teratas ke kiri/kanan (atau tombol panah) untuk
 *   memindahkannya ke belakang; klik tanpa menyeret membuka foto besar.
 * - Mode "fan": 5 kartu teratas dibentangkan; klik kartu untuk membuka.
 * - Hanya 5 foto yang ada di tumpukan. Foto ke-5 tetap; "Shuffle" melempar
 *   kartu satu per satu dan menggantinya dengan foto cadangan (6–9 menggantikan
 *   1–4, lalu sebaliknya).
 * Ukuran kartu mengikuti ukuran panggung (container query), jadi cukup
 * atur tinggi/lebar elemen pembungkus lewat className.
 *
 * photos: [{ id, src, title, caption? }]
 */
const THROW_DISTANCE = 90;
const THROW_DURATION = 340;
const VISIBLE = 5;
const STACK_ROTATE = [-2.5, 2.2, -1.4, 3.5, -3];
const SHUFFLE_STEP = THROW_DURATION + 50;

function initialDeck(source) {
  const numbered = source.map((photo, index) => ({ ...photo, number: String(index + 1).padStart(2, "0") }));
  return {
    deck: numbered.slice(0, VISIBLE),
    reserve: numbered.slice(VISIBLE),
    anchor: numbered[VISIBLE - 1]?.id,
  };
}

export function DraggablePhotoStack({ photos: source, className = "" }) {
  const [state, setState] = useState(() => initialDeck(source));
  const photos = state.deck;
  const [mode, setMode] = useState("stack");
  const [drag, setDrag] = useState({ x: 0, y: 0, active: false });
  const [thrown, setThrown] = useState(null);
  const [focus, setFocus] = useState(null);
  const [shuffling, setShuffling] = useState(false);
  const start = useRef({ x: 0, y: 0 });
  const moved = useRef(false);
  const timers = useRef([]);
  const total = source.length;
  const top = photos[0];

  const later = (fn, ms) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  const cycle = () => setState((s) => ({ ...s, deck: [...s.deck.slice(1), s.deck[0]] }));
  const uncycle = () => setState((s) => ({ ...s, deck: [s.deck[s.deck.length - 1], ...s.deck.slice(0, -1)] }));

  // Kartu teratas yang dilempar diganti foto cadangan (masuk dari belakang);
  // foto jangkar (ke-5) dan tumpukan tanpa cadangan hanya diputar.
  const swapTop = () =>
    setState((s) => {
      const [first, ...rest] = s.deck;
      if (first.id === s.anchor || s.reserve.length === 0) return { ...s, deck: [...rest, first] };
      const [incoming, ...reserve] = s.reserve;
      return { ...s, deck: [...rest, { ...incoming, incoming: true }], reserve: [...reserve, first] };
    });

  const rotateDeck = (direction) => {
    if (thrown || shuffling || mode === "fan") return;
    // Kanan = foto berikutnya, kiri = foto sebelumnya.
    if (direction === "left" && !drag.active && drag.x === 0) {
      uncycle();
      return;
    }
    setThrown(direction);
    later(() => {
      cycle();
      setThrown(null);
      setDrag({ x: 0, y: 0, active: false });
    }, THROW_DURATION);
  };

  const pointerDown = (event) => {
    if (mode !== "stack" || thrown || shuffling || event.button > 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    start.current = { x: event.clientX, y: event.clientY };
    moved.current = false;
    setDrag({ x: 0, y: 0, active: true });
  };

  const pointerMove = (event) => {
    if (!drag.active || mode !== "stack") return;
    const x = event.clientX - start.current.x;
    const y = event.clientY - start.current.y;
    if (Math.abs(x) + Math.abs(y) > 7) moved.current = true;
    setDrag({ x, y: y * 0.35, active: true });
  };

  const pointerUp = () => {
    if (!drag.active) return;
    if (Math.abs(drag.x) > THROW_DISTANCE) {
      setDrag((current) => ({ ...current, active: false }));
      setThrown(drag.x > 0 ? "right" : "left");
      later(() => {
        cycle();
        setThrown(null);
        setDrag({ x: 0, y: 0, active: false });
      }, THROW_DURATION);
    } else {
      setDrag({ x: 0, y: 0, active: false });
      if (!moved.current) setFocus(top);
    }
  };

  const pointerCancel = () => setDrag({ x: 0, y: 0, active: false });

  const shuffle = () => {
    if (shuffling || thrown) return;
    setShuffling(true);
    const settle = mode === "fan" ? 430 : 0;
    setMode("stack");

    // Hitung berapa lemparan sampai semua foto non-jangkar terganti.
    let steps = 2;
    const replace = Math.min(VISIBLE - 1, state.reserve.length);
    if (replace > 0) {
      let replaced = 0;
      steps = 0;
      while (replaced < replace && steps < photos.length) {
        if (photos[steps].id !== state.anchor) replaced += 1;
        steps += 1;
      }
      // Jangan sisakan foto jangkar di atas: lempar juga ke belakang.
      if (photos[steps]?.id === state.anchor) steps += 1;
    }

    for (let step = 0; step < steps; step += 1) {
      const at = settle + step * SHUFFLE_STEP;
      later(() => setThrown(step % 2 === 0 ? "right" : "left"), at);
      later(() => {
        swapTop();
        setThrown(null);
      }, at + THROW_DURATION);
    }
    later(() => setShuffling(false), settle + steps * SHUFFLE_STEP);
  };

  const closeFocus = useCallback(() => setFocus(null), []);

  // Lightbox: kunci scroll halaman (Lenis) dan tutup dengan Escape.
  useEffect(() => {
    if (!focus) return undefined;
    const lenis = getLenis();
    lenis?.stop();
    const onKey = (event) => event.key === "Escape" && closeFocus();
    window.addEventListener("keydown", onKey);
    return () => {
      lenis?.start();
      window.removeEventListener("keydown", onKey);
    };
  }, [focus, closeFocus]);

  return (
    <div className={`ps-stage ${mode} ${shuffling ? "shuffling" : ""} ${className}`}>
      <div className="ps-grid" aria-hidden="true" />

      <div className="ps-controls">
        <div className="ps-switch" role="group" aria-label="Tampilan foto">
          <button
            type="button"
            aria-label="Tampilan tumpuk"
            aria-pressed={mode === "stack"}
            className={mode === "stack" ? "active" : ""}
            onClick={() => setMode("stack")}
          >
            <Layers size={15} strokeWidth={1.75} />
          </button>
          <button
            type="button"
            aria-label="Tampilan kipas"
            aria-pressed={mode === "fan"}
            className={mode === "fan" ? "active" : ""}
            onClick={() => setMode("fan")}
          >
            <GalleryHorizontalEnd size={15} strokeWidth={1.75} />
          </button>
        </div>
        <button type="button" className="ps-shuffle" disabled={shuffling || Boolean(thrown)} onClick={shuffle}>
          <Shuffle size={14} strokeWidth={1.75} />
          <span>Shuffle</span>
        </button>
      </div>

      <div className="ps-deck">
        {[...photos].reverse().map((photo, reverseIndex) => {
          const index = photos.length - 1 - reverseIndex;
          const slot = Math.min(index, VISIBLE - 1);
          const isTop = index === 0;
          const dragging = isTop && mode === "stack" && (drag.active || drag.x !== 0) && !thrown;
          const style = {
            "--stack-x": `${slot * 5}px`,
            "--stack-y": `${slot * 5}px`,
            "--stack-r": `${STACK_ROTATE[slot]}deg`,
            "--fan-i": slot - 2,
            "--fan-r": `${(slot - 2) * 7}deg`,
            zIndex: photos.length - index,
            transform: dragging ? `translate3d(${drag.x}px, ${drag.y}px, 0) rotate(${drag.x * 0.045}deg)` : undefined,
          };

          return (
            <button
              key={photo.id}
              type="button"
              aria-label={`Buka ${photo.title}`}
              aria-hidden={index >= VISIBLE || undefined}
              tabIndex={isTop || (mode === "fan" && index < VISIBLE) ? 0 : -1}
              className={[
                "ps-card",
                isTop ? "top" : "",
                index >= VISIBLE ? "hidden-card" : "",
                photo.incoming ? "incoming" : "",
                drag.active && isTop ? "dragging" : "",
                isTop && thrown ? `thrown-${thrown}` : "",
              ].join(" ")}
              style={style}
              onClick={() => mode === "fan" && setFocus(photo)}
              onKeyDown={(event) => {
                if (mode === "stack" && isTop && (event.key === "Enter" || event.key === " ")) {
                  event.preventDefault();
                  setFocus(photo);
                }
              }}
              onPointerDown={isTop ? pointerDown : undefined}
              onPointerMove={isTop ? pointerMove : undefined}
              onPointerUp={isTop ? pointerUp : undefined}
              onPointerCancel={isTop ? pointerCancel : undefined}
            >
              <span className="ps-photo">
                <img src={photo.src} alt="" draggable="false" loading="lazy" decoding="async" />
                <span className="ps-shine" />
              </span>
              <span className="ps-copy">
                <span>
                  <b>{photo.title}</b>
                  {photo.caption && <small>{photo.caption}</small>}
                </span>
                <em>
                  {photo.number} / {String(total).padStart(2, "0")}
                </em>
              </span>
              <span className="ps-open" aria-hidden="true">
                <Expand size={13} strokeWidth={1.75} />
              </span>
            </button>
          );
        })}
      </div>

      {mode === "stack" && (
        <div className="ps-nav">
          <button type="button" aria-label="Foto sebelumnya" onClick={() => rotateDeck("left")}>
            <ChevronLeft size={16} strokeWidth={1.75} />
          </button>
          <button type="button" aria-label="Foto berikutnya" onClick={() => rotateDeck("right")}>
            <ChevronRight size={16} strokeWidth={1.75} />
          </button>
        </div>
      )}

      <p className="ps-hint" aria-hidden="true">
        {mode === "stack" ? "Seret foto ke samping" : "Klik foto untuk memperbesar"}
      </p>

      {focus &&
        createPortal(
          <div className="ps-lightbox" role="dialog" aria-modal="true" aria-label={focus.title} onClick={closeFocus}>
            <button type="button" aria-label="Tutup" className="ps-close" onClick={closeFocus} autoFocus>
              <X size={16} strokeWidth={1.75} />
            </button>
            <figure onClick={(event) => event.stopPropagation()}>
              <img src={focus.src} alt={focus.title} />
              <figcaption>
                <div>
                  <b>{focus.title}</b>
                  {focus.caption && <span>{focus.caption}</span>}
                </div>
                <em>
                  {focus.number} / {String(total).padStart(2, "0")}
                </em>
              </figcaption>
            </figure>
          </div>,
          document.body,
        )}
    </div>
  );
}

export default DraggablePhotoStack;
