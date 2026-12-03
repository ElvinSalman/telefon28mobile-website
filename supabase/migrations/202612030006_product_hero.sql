begin;
create unique index hero_product_unique on public.hero_slides(product_id) where product_id is not null;
create function public.shop_set_product_hero(product uuid,enabled boolean) returns void language plpgsql security invoker set search_path='' as $$
begin
 if not public.shop_admin() then raise insufficient_privilege;end if;
 perform pg_advisory_xact_lock(281203);
 perform 1 from public.products where id=product for update;if not found then raise exception 'PRODUCT_CONFLICT';end if;
 update public.hero_slides set active=enabled where product_id=product;
 if not found and enabled then insert into public.hero_slides(product_id,active,sort_order) values(product,true,coalesce((select max(sort_order)+1 from public.hero_slides),0));end if;
end$$;
revoke all on function public.shop_set_product_hero(uuid,boolean) from public,anon;
grant execute on function public.shop_set_product_hero(uuid,boolean) to authenticated;
commit;
