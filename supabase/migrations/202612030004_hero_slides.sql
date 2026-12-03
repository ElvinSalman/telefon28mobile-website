begin;
create table public.hero_slides(
 id uuid primary key default gen_random_uuid(),product_id uuid references public.products(id) on delete cascade,title jsonb not null default '{}',description jsonb not null default '{}',cta jsonb not null default '{}',
 destination text not null default '/catalog' check(destination ~ '^/[^/]' or destination ~ '^https://'),
 image_path text,active boolean not null default false,starts_at timestamptz,ends_at timestamptz,sort_order integer not null default 0,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),check(ends_at is null or starts_at is null or ends_at>starts_at));
alter table public.hero_slides enable row level security;
grant select on public.hero_slides to anon,authenticated;
grant insert,update,delete on public.hero_slides to authenticated;
create policy hero_admin on public.hero_slides for all to authenticated using(public.shop_admin()) with check(public.shop_admin());
create policy hero_visible on public.hero_slides for select using(active and (product_id is null or exists(select 1 from public.products p where p.id=product_id and p.status='published')) and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>now()));
create index hero_slides_schedule on public.hero_slides(active,sort_order,starts_at,ends_at);
create function public.touch_hero() returns trigger language plpgsql set search_path='' as $$begin new.updated_at=now();return new;end$$;
create trigger hero_updated before update on public.hero_slides for each row execute function public.touch_hero();
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('hero-images','hero-images',true,4194304,array['image/webp']);
create policy hero_files_read on storage.objects for select to authenticated using(bucket_id='hero-images' and public.shop_admin());
create policy hero_files_insert on storage.objects for insert to authenticated with check(bucket_id='hero-images' and public.shop_admin());
create policy hero_files_delete on storage.objects for delete to authenticated using(bucket_id='hero-images' and public.shop_admin() and not exists(select 1 from public.hero_slides where image_path=name));
create table public.hero_image_cleanup(path text primary key);
alter table public.hero_image_cleanup enable row level security;
grant select,insert,delete on public.hero_image_cleanup to authenticated;
create policy hero_cleanup_admin on public.hero_image_cleanup for all to authenticated using(public.shop_admin()) with check(public.shop_admin());
create function public.queue_hero_image() returns trigger language plpgsql security invoker set search_path='' as $$begin
 if old.image_path is not null and (tg_op='DELETE' or old.image_path is distinct from new.image_path) then insert into public.hero_image_cleanup values(old.image_path) on conflict do nothing;end if;return null;end$$;
create trigger hero_image_cleanup after update or delete on public.hero_slides for each row execute function public.queue_hero_image();
-- One-time initialization only. Empty configurations are never reseeded by application code.
insert into public.hero_slides(product_id,active,sort_order)
select id,true,row_number() over(order by catalog_position,id)::int from public.products p
where status='published' and exists(select 1 from public.product_images i where i.product_id=p.id)
and (featured or not exists(select 1 from public.products f where f.featured and f.status='published' and exists(select 1 from public.product_images fi where fi.product_id=f.id)))
order by catalog_position,id limit 3;
commit;
