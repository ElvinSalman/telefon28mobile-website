begin;
alter table public.site_settings add column checkout jsonb not null default '{"payments":[],"fulfillment":[]}';
alter table public.site_settings add constraint checkout_config_valid check(jsonb_typeof(checkout)='object' and checkout ?& array['payments','fulfillment'] and jsonb_typeof(checkout->'payments')='array' and jsonb_typeof(checkout->'fulfillment')='array' and (checkout->'payments') <@ '["cash","card","transfer","credit"]'::jsonb and (checkout->'fulfillment') <@ '["pickup","delivery"]'::jsonb);
commit;
