export interface Product {
  id?: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  compareAtPrice?: number | null;
  featured?: boolean;
  storage: string;
  color: string;
  images?: { url: string; alt: string }[];
  description?: Record<string, string>;
  specifications?: Record<string, string>;

  verifiedAt: string;
  condition?: "new" | "used" | "refurbished";
}
