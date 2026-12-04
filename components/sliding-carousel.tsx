"use client";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useText } from "./hooks";

type Props<T> = {
  items: T[];
  render: (item: T, active: boolean, preload: boolean) => ReactNode;
  interval: number;
  label: string;
  className: string;
};
/** Stable slide DOM: Embla alone owns drag physics, transforms and loop positioning. */
export function SlidingCarousel<T extends { id: string }>(props: Props<T>) {
  return <Track key={props.items.map((i) => i.id).join("|")} {...props} />;
}
function Track<T extends { id: string }>({
  items,
  render,
  interval,
  label,
  className,
}: Props<T>) {
  const { t } = useText();
  const count = items.length;
  // Two wide cards cannot cover both loop edges at once. Permanent copies give
  // Embla enough track length; only the selected physical card is accessible.
  const trackItems = count === 2 ? [...items, ...items] : items;
  const [viewport, api] = useEmblaCarousel({
    loop: count > 1,
    align: "center",
    containScroll: false,
    duration: 40,
    skipSnaps: false,
    watchDrag: count > 1,
    watchFocus: false,
  });
  const root = useRef<HTMLElement>(null),
    moving = useRef(false),
    wheelTime = useRef(0);
  const [physical, setPhysical] = useState(0),
    [paused, setPaused] = useState(false),
    [hover, setHover] = useState(false),
    [focused, setFocused] = useState(false),
    [hidden, setHidden] = useState(false),
    [dragging, setDragging] = useState(false),
    [inMotion, setInMotion] = useState(false),
    [reduced, setReduced] = useState(true),
    [ready, setReady] = useState(false),
    [reset, setReset] = useState(0);
  const index = count ? physical % count : 0;
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => setReduced(media.matches);
    const visibility = () => setHidden(document.hidden);
    let alive = true;
    queueMicrotask(() => {
      if (alive) {
        preference();
        visibility();
        setHover(
          !!root.current?.matches(":hover") &&
            matchMedia("(hover:hover)").matches,
        );
      }
    });
    media.addEventListener("change", preference);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      alive = false;
      media.removeEventListener("change", preference);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  useEffect(() => {
    if (!api) return;
    const select = () => setPhysical(api.selectedScrollSnap());
    const scroll = () => {
      if (!moving.current) {
        moving.current = true;
        setInMotion(true);
      }
    };
    const settle = () => {
      moving.current = false;
      setInMotion(false);
      setReset((v) => v + 1);
    };
    const down = () => setDragging(true);
    const up = () => setDragging(false);
    const init = () => {
      select();
      settle();
      setReady(true);
    };
    let alive = true;
    queueMicrotask(() => {
      if (alive) init();
    });
    api
      .on("select", select)
      .on("scroll", scroll)
      .on("settle", settle)
      .on("pointerDown", down)
      .on("pointerUp", up)
      .on("reInit", init);
    return () => {
      alive = false;
      api
        .off("select", select)
        .off("scroll", scroll)
        .off("settle", settle)
        .off("pointerDown", down)
        .off("pointerUp", up)
        .off("reInit", init);
    };
  }, [api]);
  const move = useCallback(
    (direction: number) => {
      if (!api || count < 2) return;
      setReset((v) => v + 1);
      if (direction > 0) api.scrollNext(reduced);
      else api.scrollPrev(reduced);
    },
    [api, count, reduced],
  );
  useEffect(() => {
    if (
      !api ||
      count < 2 ||
      !ready ||
      paused ||
      hover ||
      focused ||
      hidden ||
      dragging ||
      inMotion ||
      reduced
    )
      return;
    const timer = setTimeout(() => move(1), interval);
    return () => clearTimeout(timer);
  }, [
    api,
    count,
    ready,
    paused,
    hover,
    focused,
    hidden,
    dragging,
    inMotion,
    reduced,
    interval,
    move,
    reset,
  ]);
  const select = (logical: number) => {
    if (!api) return;
    setReset((v) => v + 1);
    const total = trackItems.length;
    const current = api.selectedScrollSnap();
    const candidates = trackItems
      .map((_, i) => i)
      .filter((i) => i % count === logical);
    const distance = (i: number) =>
      Math.min((i - current + total) % total, (current - i + total) % total);
    candidates.sort((a, b) => distance(a) - distance(b));
    api.scrollTo(candidates[0], reduced);
  };
  if (!count) return null;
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
      data-moving={inMotion}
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
        if (
          e.target === e.currentTarget &&
          (e.key === "ArrowRight" || e.key === "ArrowLeft")
        ) {
          e.preventDefault();
          move(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <div
        ref={viewport}
        className="carouselViewport"
        onDragStart={(e) => e.preventDefault()}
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
        <div className="carouselTrack">
          {trackItems.map((item, i) => {
            const active = i === physical;
            const distance = Math.min(
              (i - physical + trackItems.length) % trackItems.length,
              (physical - i + trackItems.length) % trackItems.length,
            );
            return (
              <div
                key={item.id + "-" + i}
                className="carouselSlide"
                data-active={active}
                data-slide={i}
                aria-hidden={!active || undefined}
                inert={!active}
                role="group"
                aria-label={`${(i % count) + 1} / ${count}`}
              >
                {render(item, active, distance <= 1)}
              </div>
            );
          })}
        </div>
      </div>
      {count > 1 && (
        <div className="carouselControls">
          <button
            className="icon"
            aria-label={t("previous")}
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
                onClick={() => select(i)}
              />
            ))}
          </div>
          <button
            className="icon"
            aria-label={t("next")}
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
