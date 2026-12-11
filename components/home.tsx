"use client";
import { eligibleSlides, type HeroSlide } from "@/lib/hero";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { useInventory } from "./inventory";
import { useText } from "./hooks";
import { artFor } from "@/lib/art";
import {ConditionBadge} from "./condition-badge";
import { ProductPrice } from "./product-price";
import { Campaigns } from "./campaigns";
import { Card } from "./products";
import { CategoryVisual } from "./category-visual";
import { SlidingCarousel } from "./sliding-carousel";
function HeroCard({
  content,
  active = true,
  preload = true,
}: {
  content?: HeroSlide;
  active?: boolean;
  preload?: boolean;
}) {
  const { t, link, locale } = useText();
  const { products, heroFailed } = useInventory();
  const hero = products.find((p) => p.id === content?.product_id);
  const title =
    content?.title[locale] ||
    content?.title.az ||
    hero?.name ||
    "Telefon28Mobile";
  const description =
    content?.description[locale] ||
    content?.description.az ||
    (hero
      ? [hero.storage, hero.color].filter(Boolean).join(" · ")
      : t("heroWelcome"));
  const destination = content?.destination || "/catalog";
  const href = hero
    ? link("products/" + hero.slug)
    : destination.startsWith("/") && !/^\/(az|ru|en)(\/|$)/.test(destination)
      ? link(destination.slice(1))
      : destination;
  const visual = content?.image_path
    ? process.env.NEXT_PUBLIC_SUPABASE_URL +
      "/storage/v1/object/public/hero-images/" +
      content.image_path
    : hero
      ? artFor(hero)
      : null;
  return (
    <div
      className={"hero premiumHero heroCard" + (!content ? " welcomeHero" : "")}
    >
      <div className="heroIn">
        <div className="heroCopy">
          {heroFailed && <p role="status">{t("serviceUnavailable")}</p>}
          <div className="kicker">
            <i />
            {t("collection")}
          </div>
          {active ? <h1>{title}</h1> : <h2 className="heroTitle">{title}</h2>}
          <p>{description}</p>
          {hero && <ProductPrice product={hero} />}
          <div className="heroButtons">
            <Link className="button primary" href={link("catalog")}>
              {t("explore")}
              <ArrowRight size={17} />
            </Link>
            <Link
              className="button subtle"
              href={content ? href : link("stores")}
            >
              {content?.cta[locale] ||
                content?.cta.az ||
                t(content ? "view" : "stores")}
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
        {visual ? (
          <div className="heroVisual photographicHero">
            {hero&&<ConditionBadge product={hero}/>}
            <div className="device">
              <Image
                unoptimized
                draggable={false}
                src={visual}
                alt={title}
                width={760}
                height={620}
                loading={preload ? "eager" : "lazy"}
              />
            </div>
          </div>
        ) : (
          <div className="welcomeMark">
            <Image
              src="/brand/telefon-28-mobile.svg"
              alt="Telefon28Mobile"
              width={300}
              height={180}
            />
            <p>{t("heroWelcomeServices")}</p>
          </div>
        )}
      </div>
    </div>
  );
}
export function Home() {
  const { t, link, locale } = useText();
  const { products, categories, offline, heroSlides } = useInventory();
  const slides = eligibleSlides(heroSlides, products);
  const router = useRouter();
  useEffect(() => {
    const refresh = () => {
      if (!document.hidden) router.refresh();
    };
    const timer = setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router]);
  return (
    <>
      {slides.length ? (
        <SlidingCarousel
          className="heroSlider"
          items={slides}
          interval={5000}
          label={t("heroManager")}
          render={(slide, active, preload) => (
            <HeroCard content={slide} active={active} preload={preload} />
          )}
        />
      ) : (
        <HeroCard />
      )}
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
                <CategoryVisual category={c.slug} />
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
            {[
              ...products.filter((p) => p.featured),
              ...products.filter((p) => !p.featured),
            ]
              .slice(0, 8)
              .map((p, i) => (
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
