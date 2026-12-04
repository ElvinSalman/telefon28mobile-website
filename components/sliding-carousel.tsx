"use client";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { animate, motion, useMotionValue } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useText } from "./hooks";

/** Five bounded visual positions (including edge buffers), one accessible slide. Resetting the track never animates. */
export function SlidingCarousel<T extends { id: string }>({
  items,
  render,
  interval,
  label,
  className,
}: {
  items: T[];
  render: (item: T, active: boolean, preload: boolean) => ReactNode;
  interval: number;
  label: string;
  className: string;
}) {
  return (
    <Track
      key={items.map((i) => i.id).join("|")}
      items={items}
      render={render}
      interval={interval}
      label={label}
      className={className}
    />
  );
}
function Track<T extends { id: string }>({
  items,
  render,
  interval,
  label,
  className,
}: {
  items: T[];
  render: (item: T, active: boolean, preload: boolean) => ReactNode;
  interval: number;
  label: string;
  className: string;
}) {
  const { t } = useText();
  const count = items.length;
  const [index, setIndex] = useState(0),
    [paused, setPaused] = useState(false),
    [hover, setHover] = useState(false),
    [focused, setFocused] = useState(false),
    [hidden, setHidden] = useState(false),
    [dragging, setDragging] = useState(false),
    [pending, setPending] = useState<{
      direction: number;
      target: number;
    } | null>(null),
    [ready, setReady] = useState(false),
    [reset, setReset] = useState(0);
  const root = useRef<HTMLElement>(null),
    card = useRef<HTMLDivElement>(null),
    busy = useRef(false),
    suppress = useRef(false),
    gesture = useRef<{
      id: number;
      x: number;
      y: number;
      time: number;
      horizontal: boolean;
    } | null>(null),
    animation = useRef<ReturnType<typeof animate> | null>(null),
    wheelTime = useRef(0);
  const x = useMotionValue(0);
  const [reduced, setReduced] = useState(true);
  const step = () => (card.current?.getBoundingClientRect().width || 0) + 16;
  const move = useCallback(
    (direction: number, target?: number) => {
      if (count < 2 || busy.current) return;
      busy.current = true;
      setPending({
        direction,
        target: target ?? (index + direction + count) % count,
      });
    },
    [count, index],
  );
  useEffect(() => {
    const visibility = () => setHidden(document.hidden);
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const motionPreference = () => setReduced(media.matches);
    media.addEventListener("change", motionPreference);
    document.addEventListener("visibilitychange", visibility);
    let alive = true;
    queueMicrotask(() => {
      if (alive) {
        setReady(true);
        visibility();
        motionPreference();
        setHover(!!root.current?.matches(":hover"));
      }
    });
    return () => {
      alive = false;
      document.removeEventListener("visibilitychange", visibility);
      media.removeEventListener("change", motionPreference);
      animation.current?.stop();
    };
  }, []);
  useLayoutEffect(() => {
    if (!pending) return;
    const control = animate(x, -pending.direction * step(), {
      duration: reduced ? 0 : 0.55,
      ease: [0.22, 1, 0.36, 1],
    });
    animation.current = control;
    let alive = true;
    void control.then(() => {
      if (!alive) return;
      x.set(0);
      setIndex(pending.target);
      setPending(null);
      busy.current = false;
    });
    return () => {
      alive = false;
      control.stop();
    };
  }, [pending, reduced, x]);
  useEffect(() => {
    if (
      count < 2 ||
      paused ||
      hover ||
      focused ||
      hidden ||
      dragging ||
      pending ||
      reduced ||
      !ready
    )
      return;
    const timer = setTimeout(() => move(1), interval);
    return () => clearTimeout(timer);
  }, [
    count,
    paused,
    hover,
    focused,
    hidden,
    dragging,
    pending,
    reduced,
    ready,
    index,
    interval,
    move,
    reset,
  ]);
  const finish = (cancel = false) => {
    const g = gesture.current;
    gesture.current = null;
    setDragging(false);
    if (!g) return;
    if (!cancel && g.horizontal) {
      const distance = x.get(),
        velocity = Math.abs(distance) / Math.max(1, performance.now() - g.time);
      if (
        Math.abs(distance) > Math.min(80, step() * 0.18) ||
        (Math.abs(distance) > 25 && velocity > 0.45)
      ) {
        move(distance < 0 ? 1 : -1);
        return;
      }
    }
    animation.current = animate(x, 0, {
      duration: reduced ? 0 : 0.3,
      ease: [0.22, 1, 0.36, 1],
    });
  };
  if (!count) return null;
  const positions = count > 1 ? [-2, -1, 0, 1, 2] : [0];
  return (
    <section
      ref={root}
      className={
        "slidingCarousel " + className + (count === 1 ? " singleSlide" : "")
      }
      aria-label={label}
      aria-roledescription="carousel"
      tabIndex={0}
      data-ready={ready}
      data-index={index}
      data-moving={!!pending}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setHover(true);
      }}
      onPointerLeave={() => setHover(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node))
          setFocused(false);
      }}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          move(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <div
        className="carouselViewport"
        onDragStart={(e) => e.preventDefault()}
        onClickCapture={(e) => {
          if (suppress.current) {
            e.preventDefault();
            e.stopPropagation();
            suppress.current = false;
          }
        }}
        onPointerDown={(e) => {
          if (count < 2 || busy.current || e.button !== 0) return;
          animation.current?.stop();
          suppress.current = false;
          gesture.current = {
            id: e.pointerId,
            x: e.clientX,
            y: e.clientY,
            time: performance.now(),
            horizontal: false,
          };
          setDragging(true);
        }}
        onPointerMove={(e) => {
          const g = gesture.current;
          if (!g || g.id !== e.pointerId) return;
          const dx = e.clientX - g.x,
            dy = e.clientY - g.y;
          if (!g.horizontal) {
            if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) {
              finish(true);
              return;
            }
            if (Math.abs(dx) < 8) return;
            g.horizontal = true;
            suppress.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
          x.set(Math.max(-step(), Math.min(step(), dx)));
        }}
        onPointerLeave={() => {
          if (gesture.current && !gesture.current.horizontal) finish(true);
        }}
        onPointerUp={() => finish()}
        onPointerCancel={() => finish(true)}
        onLostPointerCapture={(e) => {
          if (e.target === e.currentTarget && gesture.current) finish(true);
        }}
        onWheel={(e) => {
          if (
            Math.abs(e.deltaX) > Math.abs(e.deltaY) &&
            Math.abs(e.deltaX) > 20 &&
            performance.now() - wheelTime.current > 700
          ) {
            wheelTime.current = performance.now();
            move(e.deltaX > 0 ? 1 : -1);
          }
        }}
      >
        <motion.div className="carouselTrack" style={{ x }}>
          {positions.map((offset) => {
            const i =
              pending && Math.sign(offset) === pending.direction
                ? (pending.target + offset - pending.direction + count) % count
                : (index + offset + count) % count;
            const active = offset === 0;
            return (
              <div
                ref={active ? card : undefined}
                className="carouselSlide"
                key={offset}
                data-active={active}
                aria-hidden={!active || undefined}
                inert={!active || !!pending}
                role="group"
                aria-label={`${i + 1} / ${count}`}
              >
                {render(items[i], active, Math.abs(offset) <= 1)}
              </div>
            );
          })}
        </motion.div>
      </div>
      {count > 1 && (
        <div className="carouselControls">
          <button
            className="icon"
            aria-label={t("previous")}
            aria-disabled={!!pending}
            onClick={() => move(-1)}
          >
            <ChevronLeft size={20} />
          </button>
          <div className="carouselDots">
            {items.map((item, i) => (
              <button
                key={item.id}
                aria-label={label + " " + (i + 1)}
                aria-current={index === i}
                aria-disabled={!!pending}
                onClick={() => {
                  setReset((v) => v + 1);
                  if (i !== index) move(i > index ? 1 : -1, i);
                }}
              />
            ))}
          </div>
          <button
            className="icon"
            aria-label={t("next")}
            aria-disabled={!!pending}
            onClick={() => move(1)}
          >
            <ChevronRight size={20} />
          </button>
          <button
            className="icon"
            aria-label={t(paused ? "autoplayPlay" : "autoplayPause")}
            aria-pressed={paused}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <Play size={17} /> : <Pause size={17} />}
          </button>
        </div>
      )}
    </section>
  );
}
