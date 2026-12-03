begin;
create table public.campaigns(
 id uuid primary key default gen_random_uuid(),title jsonb not null default '{}',description jsonb not null default '{}',cta jsonb not null default '{}',
 destination text not null default '/catalog' check(destination ~ '^/[^/]' or destination ~ '^https://'),
 image_path text,active boolean not null default false,starts_at timestamptz,ends_at timestamptz,sort_order integer not null default 0,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),check(ends_at is null or starts_at is null or ends_at>starts_at));
alter table public.campaigns enable row level security;
grant select on public.campaigns to anon,authenticated;
grant insert,update,delete on public.campaigns to authenticated;
create policy campaign_admin on public.campaigns for all to authenticated using(public.shop_admin()) with check(public.shop_admin());
create policy campaign_visible on public.campaigns for select using(active and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>now()));
create index campaigns_schedule on public.campaigns(active,sort_order,starts_at,ends_at);
create function public.touch_campaign() returns trigger language plpgsql set search_path='' as $$begin new.updated_at=now();return new;end$$;
create trigger campaign_updated before update on public.campaigns for each row execute function public.touch_campaign();
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('campaign-images','campaign-images',true,4194304,array['image/webp']);
create policy campaign_files_read on storage.objects for select to authenticated using(bucket_id='campaign-images' and public.shop_admin());
create policy campaign_files_insert on storage.objects for insert to authenticated with check(bucket_id='campaign-images' and public.shop_admin());
create policy campaign_files_delete on storage.objects for delete to authenticated using(bucket_id='campaign-images' and public.shop_admin() and not exists(select 1 from public.campaigns where image_path=name));
create table public.campaign_image_cleanup(path text primary key);
alter table public.campaign_image_cleanup enable row level security;
grant select,insert,delete on public.campaign_image_cleanup to authenticated;
create policy campaign_cleanup_admin on public.campaign_image_cleanup for all to authenticated using(public.shop_admin()) with check(public.shop_admin());
create function public.queue_campaign_image() returns trigger language plpgsql security invoker set search_path='' as $$begin
 if old.image_path is not null and (tg_op='DELETE' or old.image_path is distinct from new.image_path) then insert into public.campaign_image_cleanup values(old.image_path) on conflict do nothing;end if;return null;end$$;
create trigger campaign_image_cleanup after update or delete on public.campaigns for each row execute function public.queue_campaign_image();
commit;
