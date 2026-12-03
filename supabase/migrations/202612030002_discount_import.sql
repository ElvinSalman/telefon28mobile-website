begin;
create or replace function public.shop_import_products(items jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare r jsonb; b text; p public.products; matches int; candidate text; results jsonb:='[]'; row_no text; is_new boolean;
begin
 if not public.shop_admin() then raise insufficient_privilege; end if;
 if jsonb_typeof(items)<>'array' or jsonb_array_length(items) not between 1 and 200 then raise exception 'Invalid import size'; end if;
 perform pg_advisory_xact_lock(hashtextextended('t28-import',0));
 for r in select value from jsonb_array_elements(items) loop
  row_no:=r->>'row'; p:=null; is_new:=false;
  if not exists(select 1 from public.categories where slug=r->>'category' and active) then raise exception 'IMPORT_ROW_% CATEGORY',row_no; end if;
  b:=public.shop_resolve_brand(r->>'brand',r->>'brand_slug');
  select * into p from public.products where import_key=r->>'import_key' for update;
  if p.id is not null and nullif(r->>'target_id','') is not null and p.id<>(r->>'target_id')::uuid then raise exception 'IMPORT_ROW_% CONFLICT',row_no; end if;
  if p.id is null and nullif(r->>'target_id','') is not null then
   select * into p from public.products where id=(r->>'target_id')::uuid for update;
   if p.id is null then raise exception 'IMPORT_ROW_% MISSING',row_no; end if;
  end if;
  if p.id is null then
   select count(*) into matches from public.products where lower(trim(regexp_replace(name,'\s+',' ','g')))=lower(r->>'name') and brand_id=b and lower(trim(storage))=lower(r->>'storage') and lower(trim(color))=lower(r->>'color');
   if matches>1 then raise exception 'IMPORT_ROW_% AMBIGUOUS',row_no; end if;
   if matches=1 then select * into p from public.products where lower(trim(regexp_replace(name,'\s+',' ','g')))=lower(r->>'name') and brand_id=b and lower(trim(storage))=lower(r->>'storage') and lower(trim(color))=lower(r->>'color') for update; end if;
  end if;
  if p.id is not null then
   if nullif(r->>'expected_updated_at','') is not null and p.updated_at<>(r->>'expected_updated_at')::timestamptz then raise exception 'IMPORT_ROW_% CONFLICT',row_no; end if;
   if p.import_key is not null and p.import_key<>r->>'import_key' then raise exception 'IMPORT_ROW_% IDENTITY',row_no; end if;
   update public.products set name=r->>'name',price=(r->>'price')::numeric,compare_at_price=case when compare_at_price>(r->>'price')::numeric then compare_at_price else null end,brand_id=b,category_id=r->>'category',
    storage=case when coalesce(r->>'storage','')='' then storage else r->>'storage' end,
    color=case when coalesce(r->>'color','')='' then color else r->>'color' end,
    description=case when coalesce(r->>'description','')='' then description else description||jsonb_build_object('az',r->>'description') end,
    import_key=r->>'import_key' where id=p.id returning * into p;
  else
   is_new:=true;candidate:=r->>'slug';
   if exists(select 1 from public.products where slug=candidate) then candidate:=left(candidate,140)||'-'||substr(md5(r->>'import_key'),1,8); end if;
   insert into public.products(slug,name,brand_id,category_id,price,storage,color,description,status,origin,import_key)
    values(candidate,r->>'name',b,r->>'category',(r->>'price')::numeric,coalesce(r->>'storage',''),coalesce(r->>'color',''),
      case when coalesce(r->>'description','')='' then '{}'::jsonb else jsonb_build_object('az',r->>'description') end,'published','owner_import',r->>'import_key') returning * into p;
  end if;
  results:=results||jsonb_build_array(jsonb_build_object('id',p.id,'slug',p.slug,'new',is_new,'row',row_no));
 end loop;
 return results;
end $$;
revoke all on function public.shop_import_products(jsonb) from public,anon;
grant execute on function public.shop_import_products(jsonb) to authenticated;

commit;
