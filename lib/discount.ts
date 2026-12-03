export function discountPercent(price: number, previous?: number | null) {
  return Number.isFinite(price) && price >= 0 && previous != null && Number.isFinite(previous) && previous > price
    ? Math.round((previous - price) / previous * 100) : null;
}
