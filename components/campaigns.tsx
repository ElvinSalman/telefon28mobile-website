"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { useText } from "./hooks";
import { campaignStatus, type Campaign } from "@/lib/campaigns";
import { SlidingCarousel } from "./sliding-carousel";
export function Campaigns() {
  const { t, locale, link } = useText();
  const [items, setItems] = useState<Campaign[]>([]);
  const [now, setNow] = useState(0);
  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      setNow(Date.now());
      try {
        const r = await fetch("/api/campaigns", { cache: "no-store" });
        if (r.ok) {
          const data = await r.json();
          if (!cancelled) setItems(data.campaigns);
        }
      } catch {}
    };
    void refresh();
    const timer = setInterval(() => void refresh(), 15000);
    const visible = () => {
      if (!document.hidden) void refresh();
    };
    document.addEventListener("visibilitychange", visible);
    return () => {
      cancelled = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", visible);
    };
  }, []);

  const eligible = items.filter((c) => campaignStatus(c, now) === "active");
  return (
    <SlidingCarousel
      className="campaignSlider"
      items={eligible}
      interval={3000}
      label={t("campaigns")}
      render={(current, _active, preload) => {
        const text = (v: Campaign["title"]) => v[locale] || v.az;
        const href =
          current.destination.startsWith("/") &&
          !/^\/(az|ru|en)(\/|$)/.test(current.destination)
            ? link(current.destination.slice(1))
            : current.destination;
        const artwork =
          !!current.image_path &&
          !text(current.description) &&
          !text(current.cta);
        const image = current.image_path ? (
          <Image
            unoptimized
            draggable={false}
            loading={preload ? "eager" : "lazy"}
            src={
              process.env.NEXT_PUBLIC_SUPABASE_URL +
              "/storage/v1/object/public/campaign-images/" +
              current.image_path
            }
            alt={text(current.title)}
            width={1600}
            height={700}
          />
        ) : null;
        return (
          <article
            className={"campaignBanner" + (artwork ? " artworkBanner" : "")}
          >
            {artwork ? (
              <a href={href} aria-label={text(current.title)}>
                {image}
              </a>
            ) : (
              <>
                {image}
                <div>
                  <span className="kicker">{t("campaigns")}</span>
                  <h2>{text(current.title)}</h2>
                  <p>{text(current.description)}</p>
                  <a className="button primary" href={href}>
                    {text(current.cta) || t("explore")}
                  </a>
                </div>
              </>
            )}
          </article>
        );
      }}
    />
  );
}
