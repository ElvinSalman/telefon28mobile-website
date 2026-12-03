"use client";
import type { Product } from "@/data/products";
import { discountPercent } from "@/lib/discount";
import { money, useText } from "./hooks";
export function ProductPrice({product:p}:{product:Pick<Product,"price"|"compareAtPrice">}) {
 const {t}=useText();const discount=discountPercent(p.price,p.compareAtPrice);
 return <span className="productPrice">{discount !== null && <del aria-label={t("previousPrice")}>{money(p.compareAtPrice!)}</del>}<strong aria-label={t("sellingPrice")}>{money(p.price)}</strong>{discount !== null && <span className="discountBadge">−{discount}%</span>}</span>;
}
