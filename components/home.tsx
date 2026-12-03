"use client";
import { ProductPrice } from "./product-price";
import {Campaigns} from "./campaigns";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
} from "lucide-react";
import { useInventory } from "./inventory";
import { artFor } from "@/lib/art";
import { useText } from "./hooks";
import {CategoryVisual} from "./category-visual";
import { Card } from "./products";

export function Home() {
  function followPointer(event: PointerEvent<HTMLAnchorElement>) {
    if (
      event.pointerType !== "mouse" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const target = event.currentTarget;
    const bounds = target.getBoundingClientRect();
    const x = (event.clientX - bounds.left - bounds.width / 2) * 0.065;
    const y = (event.clientY - bounds.top - bounds.height / 2) * 0.12;
    target.style.translate = x + "px " + y + "px";
  }
  const { t, link, locale } = useText();
  const { products, categories, offline } = useInventory();
  const [slide, setSlide] = useState(0);
  const featured = products.filter(p=>p.featured);
  const slides = (featured.some(p=>p.images?.length) ? featured : products).filter(p=>p.images?.length).slice(0, 3);
  const activeSlide = slides.length ? slide % slides.length : 0;
  const hero = slides[activeSlide];
  const slideKey = slides.map(p => p.slug).join("|");
  const sliderRef = useRef<HTMLElement>(null);
  const restartRef = useRef<() => void>(() => {});
  const count = slides.length;
  useEffect(() => {
    const element = sliderRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setTimeout> | undefined;
    let hovered = !!element?.matches(":hover") && window.matchMedia("(hover: hover)").matches;
    const clear = () => { clearTimeout(timer); timer = undefined; };
    const restart = () => {
      clear();
      if (count < 2 || hovered || document.hidden || reduced.matches) return;
      timer = setTimeout(() => { if (document.hidden || reduced.matches || hovered) { clear(); return; } setSlide(current => (current % count + 1) % count); restart(); }, 5000);
    };
    const enter = (event: globalThis.PointerEvent) => { if(event.pointerType === "mouse") { hovered = true; clear(); } };
    const leave = () => { hovered = false; restart(); };
    restartRef.current = restart;
    element?.addEventListener("pointerenter", enter);
    element?.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", restart);
    reduced.addEventListener("change", restart);
    restart();
    return () => {
      clear(); restartRef.current = () => {};
      element?.removeEventListener("pointerenter", enter);
      element?.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", restart);
      reduced.removeEventListener("change", restart);
    };
  }, [count, slideKey]);
  const selectSlide = (index: number) => { setSlide(index); restartRef.current(); };
  return (
    <>
      <section className="hero" ref={sliderRef}>
        <div className="heroGrid" />
        <div className="wrap heroIn">
          <div className="heroCopy">
            <div className="kicker">
              <i />
              {t("collection")} <span>/</span> 2026
            </div>
            <h1>
              {[t("hero1"), t("hero2")].map((s, i) => (
                <motion.span
                  key={s}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.12 * i }}
                >
                  {s}
                </motion.span>
              ))}
            </h1>
            <motion.p key={hero?.slug || "empty"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
              {hero
                ? [hero.name, hero.storage, hero.color]
                    .filter(Boolean)
                    .join(" · ")
                : t("serviceText")}
            </motion.p>
            {hero && <ProductPrice product={hero} />}
            <div className="heroButtons">
              <Link
                className="button primary"
                href={link("catalog")}
                onPointerMove={followPointer}
                onPointerLeave={(e) => {
                  e.currentTarget.style.translate = "";
                }}
              >
                {t("explore")}
                <ArrowRight size={17} />
              </Link>
              <Link
                className="button subtle"
                href={hero ? link("products/" + hero.slug) : link("trade-in")}
              >
                {t(hero ? "view" : "trade-in")}
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
          <div className={"heroVisual "+(hero?.images?.length?"photographicHero":"")}>
            <div className="orbit" />
            <motion.div
              className="device"
              key={hero?.slug || "empty"}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <Image
                unoptimized
                src={hero ? artFor(hero) : "/brand/telefon-28-mobile.svg"}
                width={760}
                height={620}
                priority
                alt={hero?.name || t("art")}
              />
            </motion.div>
            <div className="spec">
              <i />
              <div>
                <b>{hero?.name || t("art")}</b>
                <small>
                  {hero
                    ? [hero.color, hero.storage].filter(Boolean).join(" / ")
                    : "Telefon28Mobile"}
                </small>
              </div>
            </div>
          </div>
          {slides.length > 1 && (
            <div className="heroFoot">
              <div className="sequence">
                <b>0{activeSlide + 1}</b>
                <div>
                  {slides.map((_, i) => (
                    <button
                      key={i}
                      aria-label={t("collection") + " " + (i + 1)}
                      aria-current={activeSlide === i}
                      onClick={() => selectSlide(i)}
                    />
                  ))}
                </div>
                0{slides.length}
              </div>
              <div className="heroArrows">
                {[-1, 1].map((d) => (
                  <button
                    className="icon"
                    key={d}
                    aria-label={t(d < 0 ? "previous" : "next")}
                    onClick={() =>
                      selectSlide((activeSlide + d + slides.length) % slides.length)
                    }
                  >
                    {d < 0 ? <ChevronLeft /> : <ChevronRight />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
      <Campaigns />
      <div className="wrap">
        <section className="section">
          <div className="sectionHead">
            <h2>{t("categories")}</h2>
            <Link href={link("catalog")}>
              {t("allProducts")}
              <ArrowUpRight size={16} />
            </Link>
          </div>
          <div className="catGrid">
            {categories.map((c, i) => (
              <Link
                key={c.slug}
                className={"cat cat" + i}
                href={link("catalog?category=" + c.slug)}
              >
                <CategoryVisual category={c.slug}/>
                <div>
                  {c[locale]}
                  <ArrowUpRight size={15} />
                </div>
              </Link>
            ))}
          </div>
        </section>
        <section className="section">
          <div className="sectionHead">
            <h2>{t("selected")}</h2>
            <Link href={link("catalog")}>
              {t("catalog")} <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid">
            {!products.length && (
              <p>{t(offline ? "catalogOffline" : "catalogEmpty")}</p>
            )}
            {products.slice(0, 8).map((p, i) => (
              <Card key={p.slug} p={p} i={i} />
            ))}
          </div>
        </section>
        {!!products.length && (
          <section className="section">
            <h2>{t("brands")}</h2>
            <div className="brands">
              {Array.from(new Set(products.map((p) => p.brand))).map((b) => (
                <Link
                  key={b}
                  href={link("catalog?brand=" + encodeURIComponent(b))}
                >
                  {b}
                </Link>
              ))}
            </div>
          </section>
        )}
        <section className="bento section">
          <div>
            <div className="kicker">Telefon 28 Mobile</div>
            <h2>{t("services")}</h2>
            <p>{t("serviceText")}</p>
            <Link className="textlink" href={link("services")}>
              {t("services")} <ArrowRight size={16} />
            </Link>
          </div>
          <div>
            <MapPin />
            <h2>{t("visit")}</h2>
            <p>{t("addressLine")}</p>
            <Link className="textlink" href={link("contact")}>
              {t("contact")}
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}

