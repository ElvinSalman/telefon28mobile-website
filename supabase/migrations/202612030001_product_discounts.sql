begin;
alter table public.products add column compare_at_price numeric(12,2);
alter table public.products add constraint product_discount_valid check(compare_at_price is null or compare_at_price>price);
commit;
