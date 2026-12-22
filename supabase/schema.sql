-- HUMO INC Supabase schema
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('customer','admin','courier')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  price integer not null check (price > 0),
  description text not null default '',
  image_url text not null,
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone text not null,
  address text not null,
  items jsonb not null,
  total integer not null check (total > 0),
  status text not null default 'new' check (status in ('new','assigned','picked_up','on_the_way','delivered')),
  courier_id uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create or replace function public.current_profile_role()
returns text language sql stable security definer set search_path=public
as $$ select role from public.profiles where id=auth.uid() and active=true limit 1 $$;

create or replace function public.submit_order(
 p_customer_name text, p_phone text, p_address text, p_items jsonb
) returns uuid language plpgsql security definer set search_path=public
as $$
declare v_id uuid; v_total integer; v_items jsonb;
begin
 if length(trim(coalesce(p_customer_name,'')))=0 or length(trim(coalesce(p_phone,'')))=0 or length(trim(coalesce(p_address,'')))=0 then
  raise exception 'Ism, telefon va manzilni kiriting';
 end if;
 if jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'Savatcha bo‘sh'; end if;
 select sum(p.price * greatest(1, least(50, (x->>'qty')::integer))),
        jsonb_agg(jsonb_build_object('id',p.id,'name',p.name,'price',p.price,'qty',greatest(1,least(50,(x->>'qty')::integer))))
 into v_total,v_items
 from jsonb_array_elements(p_items) x
 join public.products p on p.id=(x->>'product_id')::uuid and p.is_available=true;
 if v_total is null or jsonb_array_length(v_items)<>jsonb_array_length(p_items) then raise exception 'Menyuda mavjud bo‘lmagan mahsulot bor'; end if;
 insert into public.orders(customer_name,phone,address,items,total,status)
 values(trim(p_customer_name),trim(p_phone),trim(p_address),v_items,v_total,'new') returning id into v_id;
 return v_id;
end $$;

create or replace function public.courier_update_order_status(p_order_id uuid,p_status text)
returns void language plpgsql security definer set search_path=public
as $$
begin
 if public.current_profile_role()<>'courier' then raise exception 'Faqat kuryer ruxsat etilgan'; end if;
 if p_status not in ('picked_up','on_the_way','delivered') then raise exception 'Holat noto‘g‘ri'; end if;
 update public.orders set status=p_status where id=p_order_id and courier_id=auth.uid();
 if not found then raise exception 'Buyurtma topilmadi yoki sizga biriktirilmagan'; end if;
end $$;

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;

drop policy if exists "profile self or admin read" on public.profiles;
create policy "profile self or admin read" on public.profiles for select to authenticated
using (id=auth.uid() or public.current_profile_role()='admin');
drop policy if exists "products public read" on public.products;
create policy "products public read" on public.products for select to anon,authenticated using (is_available=true or public.current_profile_role()='admin');
drop policy if exists "products admin manage" on public.products;
create policy "products admin manage" on public.products for all to authenticated
using (public.current_profile_role()='admin') with check (public.current_profile_role()='admin');
drop policy if exists "orders admin or assigned courier read" on public.orders;
create policy "orders admin or assigned courier read" on public.orders for select to authenticated
using (public.current_profile_role()='admin' or (public.current_profile_role()='courier' and courier_id=auth.uid()));
drop policy if exists "orders admin update" on public.orders;
create policy "orders admin update" on public.orders for update to authenticated
using (public.current_profile_role()='admin') with check (public.current_profile_role()='admin');

grant usage on schema public to anon, authenticated;
grant select on public.products to anon, authenticated;
grant select on public.profiles, public.orders to authenticated;
grant insert,update,delete on public.products to authenticated;
grant update on public.orders to authenticated;
grant execute on function public.submit_order(text,text,text,jsonb) to anon,authenticated;
grant execute on function public.courier_update_order_status(uuid,text) to authenticated;

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('products','products',true,5242880,array['image/png','image/jpeg','image/webp'])
on conflict (id) do update set public=true,file_size_limit=5242880;

drop policy if exists "Product images public read" on storage.objects;
create policy "Product images public read" on storage.objects for select to anon,authenticated using (bucket_id='products');
drop policy if exists "Admins upload product images" on storage.objects;
create policy "Admins upload product images" on storage.objects for insert to authenticated
with check (bucket_id='products' and public.current_profile_role()='admin');
drop policy if exists "Admins update product images" on storage.objects;
create policy "Admins update product images" on storage.objects for update to authenticated
using (bucket_id='products' and public.current_profile_role()='admin') with check (bucket_id='products' and public.current_profile_role()='admin');
drop policy if exists "Admins delete product images" on storage.objects;
create policy "Admins delete product images" on storage.objects for delete to authenticated
using (bucket_id='products' and public.current_profile_role()='admin');

-- Create auth users in Supabase Authentication, then insert their profile rows:
-- insert into public.profiles(id,role,active) values ('AUTH_USER_UUID','admin',true);
-- insert into public.profiles(id,role,active) values ('COURIER_AUTH_USER_UUID','courier',true);
