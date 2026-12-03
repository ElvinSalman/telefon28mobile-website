begin;
create table public.trade_valuations(id uuid primary key default gen_random_uuid(),brand text not null check(length(trim(brand)) between 1 and 80),model text not null check(length(trim(model)) between 1 and 120),storage text not null check(length(trim(storage)) between 1 and 80),value numeric(12,2) not null check(value>=0 and value<1000000000),active boolean not null default false);
create unique index trade_model_storage on public.trade_valuations(lower(trim(brand)),lower(trim(model)),lower(trim(storage)));
create table public.credit_terms(id uuid primary key default gen_random_uuid(),months integer not null unique check(months between 1 and 120),surcharge numeric(6,2) not null check(surcharge between 0 and 500),minimum numeric(12,2) not null default 0 check(minimum>=0 and minimum<1000000000),maximum numeric(12,2) check(maximum>=minimum and maximum<1000000000),conditions jsonb not null default '{}',active boolean not null default false);
alter table public.trade_valuations enable row level security;alter table public.credit_terms enable row level security;
grant select on public.trade_valuations,public.credit_terms to anon,authenticated;
grant insert,update,delete on public.trade_valuations,public.credit_terms to authenticated;
create policy valuation_admin on public.trade_valuations for all to authenticated using(public.shop_admin()) with check(public.shop_admin());
create policy valuation_visible on public.trade_valuations for select using(active);
create policy credit_admin on public.credit_terms for all to authenticated using(public.shop_admin()) with check(public.shop_admin());
create policy credit_visible on public.credit_terms for select using(active);
alter table public.trade_in_requests add column valuation_id uuid references public.trade_valuations(id),add column estimate jsonb;
-- Only server ingestion can call this function. Prices and names are read from the database, never trusted from the browser.
create or replace function public.shop_trade(payload jsonb) returns void language plpgsql security definer set search_path='' as $$
declare v public.trade_valuations;p public.products;snapshot jsonb;old_model text:=payload->>'model';old_storage text:=payload->>'storage';vid uuid;
begin
 if nullif(payload->>'valuation_id','') is not null or nullif(payload->>'new_product_id','') is not null then
  select * into v from public.trade_valuations where id=(payload->>'valuation_id')::uuid and active for share;
  select * into p from public.products where id=(payload->>'new_product_id')::uuid and status='published' and category_id='phone' and exists(select 1 from public.categories c where c.slug=category_id and c.active) for share;
  if v.id is null or p.id is null then raise exception 'ESTIMATE_UNAVAILABLE';end if;
  vid:=v.id;old_model:=v.brand||' '||v.model;old_storage:=v.storage;
  snapshot:=jsonb_build_object('old_device',old_model,'storage',old_storage,'valuation',v.value,'new_product_id',p.id,'new_product',p.name,'new_price',p.price,'difference',greatest(0,p.price-v.value),'estimated_at',now());
 end if;
 insert into public.trade_in_requests(name,phone,model,storage,condition,notes,valuation_id,estimate) values(payload->>'name',payload->>'phone',old_model,old_storage,payload->>'condition',payload->>'notes',vid,snapshot);
 perform public.shop_count('trade_in','');
end$$;
commit;
