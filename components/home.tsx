"use client";
import {eligibleSlides} from "@/lib/hero";
import {useRouter} from "next/navigation";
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
  const { products, categories, offline, heroSlides, heroFailed } = useInventory();
  const [slide, setSlide] = useState(0);
  const slides = eligibleSlides(heroSlides, products);
  const router=useRouter();
  useEffect(()=>{const refresh=()=>{if(!document.hidden)router.refresh();};const timer=setInterval(refresh,30000);window.addEventListener("focus",refresh);document.addEventListener("visibilitychange",refresh);return()=>{clearInterval(timer);window.removeEventListener("focus",refresh);document.removeEventListener("visibilitychange",refresh);};},[router]);
  const activeSlide = slides.length ? slide % slides.length : 0;
  const content = slides[activeSlide];
  const hero = products.find(p=>p.id===content?.product_id);
  const title=content?.title[locale]||content?.title.az||hero?.name||"Telefon28Mobile";
  const description=content?.description[locale]||content?.description.az||(hero?[hero.storage,hero.color].filter(Boolean).join(" · "):t("heroWelcome"));
  const customHref=content?.destination||"/catalog";
  const href=hero?link("products/"+hero.slug):customHref.startsWith('/')&&!/^\/(az|ru|en)(\/|$)/.test(customHref)?link(customHref.slice(1)):customHref;
  const visual=content?.image_path?process.env.NEXT_PUBLIC_SUPABASE_URL+'/storage/v1/object/public/hero-images/'+content.image_path:hero?artFor(hero):null;
  const touch=useRef<{x:number;y:number}|null>(null);
  const slideKey = slides.map(p => p.id).join("|");
  const sliderRef = useRef<HTMLElement>(null);
  const touching=useRef(false);
  const restartRef = useRef<() => void>(() => {});
  const count = slides.length;
  useEffect(() => {
    const element = sliderRef.current;
    if(element)element.dataset.ready="true";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setTimeout> | undefined;
    let hovered = !!element?.matches(":hover") && window.matchMedia("(hover: hover)").matches;
    const clear = () => { clearTimeout(timer); timer = undefined; };
    const restart = () => {
      clear();
      if (count < 2 || touching.current || hovered || document.hidden || reduced.matches) return;
      timer = setTimeout(() => { if (document.hidden || reduced.matches || hovered || touching.current) { clear(); return; } setSlide(current => (current % count + 1) % count); restart(); }, 5000);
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
      <section className={"hero premiumHero"+(!content?" welcomeHero":"")} ref={sliderRef} tabIndex={0} aria-label={t('heroManager')}
 onKeyDown={e=>{if(e.target!==e.currentTarget||count<2)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();selectSlide((activeSlide+(e.key==='ArrowRight'?1:count-1))%count);}}}
 onTouchCancel={()=>{touching.current=false;touch.current=null;restartRef.current();}}
 onTouchStart={e=>{touching.current=true;restartRef.current();touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY};}}
 onTouchEnd={e=>{touching.current=false;restartRef.current();const start=touch.current;touch.current=null;if(!start||count<2)return;const dx=e.changedTouches[0].clientX-start.x,dy=e.changedTouches[0].clientY-start.y;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))selectSlide((activeSlide+(dx<0?1:count-1))%count);}}>
        <div className="heroGrid" />
        <div className="wrap heroIn">
          <div className="heroCopy">{heroFailed&&<p role="status">{t("serviceUnavailable")}</p>}
            <div className="kicker">
              <i />
              {t("collection")} <span>/</span> 2026
            </div>
            <motion.h1 key={content?.id||'welcome'} initial={count>1?{opacity:0,y:8}:false} animate={{opacity:1,y:0}} transition={{duration:.3}}>{title}</motion.h1>
            <p>{description}</p>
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
                href={content?href:link("stores")}
              >
                {content?.cta[locale]||content?.cta.az||t(content?"view":"stores")}
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
          {visual ? <div className="heroVisual photographicHero">
            <div className="orbit" />
            <motion.div
              className="device"
              key={content?.id || "empty"}
              initial={count>1?{ opacity: 0, x: 10 }:false}
              animate={{ opacity: 1, x: 0 }}
            >
              <Image
                unoptimized
                src={visual}
                width={760}
                height={620}
                priority
                alt={title}
              />
            </motion.div>
            <div className="spec">
              <i />
              <div>
                <b>{title}</b>
                <small>
                  {hero
                    ? [hero.color, hero.storage].filter(Boolean).join(" / ")
                    : "Telefon28Mobile"}
                </small>
              </div>
            </div>
          </div>
          : <div className="welcomeMark"><Image src="/brand/telefon-28-mobile.svg" alt="Telefon28Mobile" width={300} height={180}/><p>{t("heroWelcomeServices")}</p></div>}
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
            {[...products.filter(p=>p.featured),...products.filter(p=>!p.featured)].slice(0, 8).map((p, i) => (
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

