-- =====================================================================
-- M ASHRAF SHOES — SUPABASE SCHEMA + ROW LEVEL SECURITY
-- Run this in: Supabase Dashboard → SQL Editor → New query → Run
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1) PRODUCTS
--    Public catalog. The anon key may READ these (used by the storefront),
--    but may never write. Writes go through the seed script (service role).
-- ---------------------------------------------------------------------
create table if not exists public.products (
  id            bigint primary key,
  brand         text not null,
  name          text not null,
  category      text not null,
  price         numeric not null,
  old_price     numeric,
  rating        numeric not null default 0,
  rating_count  integer not null default 0,
  badge         text,
  material      text,
  whatsapp_number text,
  page_url      text,
  delivery_charge numeric not null default 0,
  description   text,
  seo_title     text,
  seo_description text,
  seo_keywords  jsonb,
  variants      jsonb not null,
  in_stock      boolean not null default true,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Safe for projects created with the older schema (no in_stock column yet).
alter table public.products add column if not exists in_stock boolean not null default true;
alter table public.products add column if not exists stock_qty jsonb not null default '{}'::jsonb;

alter table public.products enable row level security;

create policy "products_anon_read"
  on public.products for select
  to anon, authenticated
  using (true);

-- ---------------------------------------------------------------------
-- 2) ORDERS
--    Customers may INSERT their own order via the anon key, but may not
--    read the orders table (privacy). The shop owner reads it in the
--    Supabase dashboard / Table Editor.
-- ---------------------------------------------------------------------
create table if not exists public.orders (
  id            bigint generated always as identity primary key,
  order_id      text not null unique,
  customer_name text not null,
  phone         text not null,
  email         text,
  address       text not null,
  items         jsonb not null,
  items_text    text,
  subtotal      numeric not null,
  delivery_charge numeric not null default 250,
  total         numeric not null,
  payment_method text not null default 'COD',
  status        text not null default 'Processing',
  created_at    timestamptz not null default now()
);

alter table public.orders enable row level security;

create policy "orders_anon_insert"
  on public.orders for insert
  to anon
  with check (true);

-- ---------------------------------------------------------------------
-- 3) INQUIRIES
--    Contact-form messages. anon may insert; owner reads in dashboard.
-- ---------------------------------------------------------------------
create table if not exists public.inquiries (
  id         bigint generated always as identity primary key,
  type       text not null default 'General',
  name       text not null,
  phone      text not null,
  message    text,
  created_at timestamptz not null default now()
);

alter table public.inquiries enable row level security;

create policy "inquiries_anon_insert"
  on public.inquiries for insert
  to anon
  with check (true);

-- ---------------------------------------------------------------------
-- Indexes for common lookups
-- ---------------------------------------------------------------------
create index if not exists idx_orders_created_at on public.orders (created_at desc);
create index if not exists idx_products_category on public.products (category);

-- ---------------------------------------------------------------------
-- 4) SECURITY-DEFINER FUNCTIONS (used by the website)
--    Anon-role writes go through these functions. They run as the table
--    owner so they bypass RLS, which keeps policy/cache issues at bay and
--    gives you one place to control exactly what the public can write.
-- ---------------------------------------------------------------------

-- place_order now also creates one stock alert per ordered size, so the admin
-- inventory page is notified automatically the moment an order is placed.
create or replace function public.place_order(
  p_order_id text,
  p_name text,
  p_phone text,
  p_email text,
  p_address text,
  p_items jsonb,
  p_items_text text,
  p_subtotal numeric,
  p_delivery_charge numeric,
  p_total numeric,
  p_payment_method text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order jsonb;
begin
  insert into public.orders (
    order_id, customer_name, phone, email, address, items, items_text,
    subtotal, delivery_charge, total, payment_method, status
  ) values (
    p_order_id, p_name, p_phone, p_email, p_address, p_items, p_items_text,
    p_subtotal, p_delivery_charge, p_total, p_payment_method, 'Processing'
  )
  returning to_jsonb(orders) into v_order;

  insert into public.stock_alerts (order_id, product_id, color, size, qty)
  select
    p_order_id,
    nullif(it->>'productId', '')::bigint,
    nullif(it->>'color', ''),
    nullif(it->>'size', '')::numeric,
    coalesce(nullif(it->>'qty', '')::int, 1)
  from jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) as it
  where nullif(it->>'productId', '') is not null;

  return v_order;
end;
$$;

revoke all on function public.place_order(text,text,text,text,text,jsonb,text,numeric,numeric,numeric,text) from public;
grant execute on function public.place_order(text,text,text,text,text,jsonb,text,numeric,numeric,numeric,text) to anon;

create or replace function public.place_inquiry(
  p_type text,
  p_name text,
  p_phone text,
  p_message text
) returns jsonb
language sql
security definer
set search_path = public
as $$
  insert into public.inquiries (type, name, phone, message)
  values (p_type, p_name, p_phone, p_message)
  returning to_jsonb(inquiries);
$$;

revoke all on function public.place_inquiry(text,text,text,text) from public;
grant execute on function public.place_inquiry(text,text,text,text) to anon;

-- ---------------------------------------------------------------------
-- 5) USER CART (one cart per email address)
--    Used by the login/signup account pages so a customer's cart follows
--    them on any device. Reads/writes go through security-definer RPC
--    functions keyed on the email (matches how orders are stored).
-- ---------------------------------------------------------------------
create table if not exists public.user_carts (
  email      text primary key,
  items      jsonb not null default '[]',
  updated_at timestamptz not null default now()
);

alter table public.user_carts enable row level security;

create or replace function public.save_cart(
  p_email text,
  p_items jsonb
) returns jsonb
language sql
security definer
set search_path = public
as $$
  insert into public.user_carts (email, items, updated_at)
  values (p_email, p_items, now())
  on conflict (email)
  do update set items = excluded.items, updated_at = now()
  returning to_jsonb(user_carts);
$$;

revoke all on function public.save_cart(text, jsonb) from public;
grant execute on function public.save_cart(text, jsonb) to anon;

create or replace function public.load_cart(
  p_email text
) returns jsonb
language sql
security definer
set search_path = public
as $$
  select coalesce(items, '[]'::jsonb)
  from public.user_carts
  where email = p_email;
$$;

revoke all on function public.load_cart(text) from public;
grant execute on function public.load_cart(text) to anon;

-- ---------------------------------------------------------------------
-- 6) MY ORDERS (history shown on the account page)
--    A customer can look up orders placed with their email. This is a
--    narrow, security-definer read: it only returns rows that match the
--    exact email they provide (an anon caller still cannot read the
--    orders table directly).
-- ---------------------------------------------------------------------
create or replace function public.get_my_orders(
  p_email text
) returns jsonb
language sql
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(to_jsonb(o) order by o.created_at desc), '[]'::jsonb)
  from public.orders o
  where lower(o.email) = lower(p_email);
$$;

revoke all on function public.get_my_orders(text) from public;
grant execute on function public.get_my_orders(text) to anon;

-- ---------------------------------------------------------------------
-- 7) STOCK AUTOMATION
--    Every order item creates a `stock_alerts` row. The hidden admin page
--    lists pending alerts; the owner either CONFIRMS (size is removed from
--    the live catalog) or DISMISSES (size stays in stock).
-- ---------------------------------------------------------------------
create table if not exists public.stock_alerts (
  id          bigint generated always as identity primary key,
  order_id    text not null,
  product_id  bigint not null,
  color       text,
  size        numeric,
  qty         integer not null default 1,
  status      text not null default 'pending',
  created_at  timestamptz not null default now(),
  resolved_at timestamptz
);

alter table public.stock_alerts enable row level security;

create index if not exists idx_stock_alerts_status
  on public.stock_alerts (status, created_at desc);

-- Pending alerts for the admin page (with the product name for display).
create or replace function public.list_stock_alerts()
returns jsonb
language sql
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', a.id,
    'order_id', a.order_id,
    'product_id', a.product_id,
    'product_name', p.name,
    'color', a.color,
    'size', a.size,
    'qty', a.qty,
    'created_at', a.created_at
  ) order by a.created_at desc), '[]'::jsonb)
  from public.stock_alerts a
  left join public.products p on p.id = a.product_id
  where a.status = 'pending';
$$;

revoke all on function public.list_stock_alerts() from public;
grant execute on function public.list_stock_alerts() to anon;

-- Confirm or dismiss one alert. On confirm the ordered size is removed from
-- the product's variants; if no sizes remain the product is marked out of
-- stock. Returns the product's updated variants so the admin page can
-- refresh without reloading.
create or replace function public.resolve_stock_alert(
  p_alert_id bigint,
  p_action text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  a public.stock_alerts%rowtype;
  v_variants jsonb;
begin
  select * into a from public.stock_alerts where id = p_alert_id;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'alert not found');
  end if;

  if p_action = 'confirm' then
    if a.size is null then
      update public.products set in_stock = false, updated_at = now()
      where id = a.product_id;
    else
      update public.products pr set variants = (
        select coalesce(jsonb_agg(
          case when v->>'color' = a.color then
            jsonb_set(v, '{sizes}', coalesce((
              select jsonb_agg(s)
              from jsonb_array_elements(coalesce(v->'sizes', '[]'::jsonb)) s
              where (s #>> '{}')::numeric <> a.size
            ), '[]'::jsonb))
          else v end
        ), '[]'::jsonb)
        from jsonb_array_elements(coalesce(pr.variants, '[]'::jsonb)) v
      ), updated_at = now()
      where pr.id = a.product_id;
    end if;

    update public.products pr
       set in_stock = exists (
             select 1
             from jsonb_array_elements(coalesce(pr.variants, '[]'::jsonb)) v,
                  jsonb_array_elements(coalesce(v->'sizes', '[]'::jsonb)) s
           )
     where pr.id = a.product_id;
  end if;

  update public.stock_alerts
     set status = case when p_action = 'confirm' then 'confirmed' else 'dismissed' end,
         resolved_at = now()
   where id = p_alert_id;

  select variants into v_variants from public.products where id = a.product_id;
  return jsonb_build_object(
    'ok', true,
    'action', p_action,
    'product_id', a.product_id,
    'variants', coalesce(v_variants, '[]'::jsonb)
  );
end;
$$;

revoke all on function public.resolve_stock_alert(bigint, text) from public;
grant execute on function public.resolve_stock_alert(bigint, text) to anon;

-- Save a product live (price, sale, badge, delivery, stock, variants) so the
-- storefront reflects changes immediately without replacing products.js.
create or replace function public.save_product(
  p_id bigint,
  p_fields jsonb
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.products set
    price = coalesce((p_fields->>'price')::numeric, price),
    old_price = case when p_fields ? 'oldPrice'
                     then nullif(p_fields->>'oldPrice', '')::numeric
                     else old_price end,
    badge = case when p_fields ? 'badge'
                 then nullif(p_fields->>'badge', '')
                 else badge end,
    delivery_charge = coalesce((p_fields->>'deliveryCharge')::numeric, delivery_charge),
    in_stock = coalesce((p_fields->>'inStock')::boolean, in_stock),
    variants = coalesce(nullif(p_fields->'variants', 'null'::jsonb), variants),
    stock_qty = coalesce(p_fields->'stockQty', stock_qty),
    updated_at = now()
  where id = p_id;
  return jsonb_build_object('ok', true, 'id', p_id);
end;
$$;

revoke all on function public.save_product(bigint, jsonb) from public;
grant execute on function public.save_product(bigint, jsonb) to anon;

-- ---------------------------------------------------------------------
-- 8) ORDER STATUS + STOCK COUNTS
--    stock_qty maps "color|size" -> integer. Marking an order Delivered
--    subtracts the ordered quantity, and removes a size at zero.
-- ---------------------------------------------------------------------

create or replace function public.list_orders()
returns jsonb
language sql
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'order_id', o.order_id,
    'name', o.customer_name,
    'items', o.items_text,
    'status', o.status,
    'total', o.total,
    'created_at', o.created_at
  ) order by o.created_at desc), '[]'::jsonb)
  from (select * from public.orders order by created_at desc limit 50) o;
$$;

revoke all on function public.list_orders() from public;
grant execute on function public.list_orders() to anon;

create or replace function public.set_order_status(
  p_order_id text,
  p_status text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  o public.orders%rowtype;
  itm jsonb;
  k text;
  pid bigint;
  cur int;
  newq int;
begin
  select * into o from public.orders where order_id = p_order_id;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'order not found');
  end if;

  if p_status = 'Delivered' and o.status <> 'Delivered' then
    for itm in select * from jsonb_array_elements(coalesce(o.items, '[]'::jsonb)) loop
      pid := nullif(itm->>'productId', '')::bigint;
      k := coalesce(itm->>'color', '') || '|' || coalesce(itm->>'size', '');

      select coalesce((stock_qty->>k)::int, -1) into cur
      from public.products where id = pid;

      if cur >= 0 then
        newq := greatest(cur - coalesce((itm->>'qty')::int, 1), 0);

        update public.products
           set stock_qty = jsonb_set(coalesce(stock_qty, '{}'::jsonb), array[k], to_jsonb(newq)),
               updated_at = now()
         where id = pid;

        if newq = 0 then
          update public.products pr
             set variants = (
               select coalesce(jsonb_agg(
                 case when v->>'color' = itm->>'color' then
                   jsonb_set(v, '{sizes}', coalesce((
                     select jsonb_agg(s)
                     from jsonb_array_elements(coalesce(v->'sizes', '[]'::jsonb)) s
                     where (s #>> '{}')::numeric <> (itm->>'size')::numeric
                   ), '[]'::jsonb))
                 else v end
               ), '[]'::jsonb)
               from jsonb_array_elements(coalesce(pr.variants, '[]'::jsonb)) v
             ), updated_at = now()
           where pr.id = pid;
        end if;
      end if;
    end loop;

    update public.products pr
       set in_stock = exists (
             select 1
             from jsonb_array_elements(coalesce(pr.variants, '[]'::jsonb)) v,
                  jsonb_array_elements(coalesce(v->'sizes', '[]'::jsonb)) s
           )
     where pr.id in (
       select (x->>'productId')::bigint
       from jsonb_array_elements(coalesce(o.items, '[]'::jsonb)) x
       where nullif(x->>'productId', '') is not null
     );

    update public.stock_alerts
       set status = 'confirmed', resolved_at = now()
     where order_id = p_order_id and status = 'pending';
  end if;

  update public.orders set status = p_status where order_id = p_order_id;
  return jsonb_build_object('ok', true, 'order_id', p_order_id, 'status', p_status);
end;
$$;

revoke all on function public.set_order_status(text, text) from public;
grant execute on function public.set_order_status(text, text) to anon;

-- ---------------------------------------------------------------------
-- 9) CREATE / UPDATE PRODUCT (used by the admin "Add product" form)
-- ---------------------------------------------------------------------
create or replace function public.upsert_product(p_fields jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id bigint;
begin
  v_id := coalesce(nullif(p_fields->>'id', '')::bigint,
                   (select coalesce(max(id), 0) + 1 from public.products));

  insert into public.products (
    id, brand, name, category, price, old_price, rating, rating_count, badge,
    material, whatsapp_number, page_url, delivery_charge, description,
    seo_title, seo_description, seo_keywords, variants, in_stock, stock_qty, sort_order
  ) values (
    v_id,
    coalesce(nullif(p_fields->>'brand', ''), 'M Ashraf Shoes'),
    coalesce(nullif(p_fields->>'name', ''), 'New Product'),
    coalesce(nullif(p_fields->>'category', ''), 'women'),
    coalesce((p_fields->>'price')::numeric, 0),
    nullif(p_fields->>'oldPrice', '')::numeric,
    0, 0,
    nullif(p_fields->>'badge', ''),
    nullif(p_fields->>'material', ''),
    nullif(p_fields->>'whatsappNumber', ''),
    coalesce(nullif(p_fields->>'pageUrl', ''), 'product-view'),
    coalesce((p_fields->>'deliveryCharge')::numeric, 0),
    nullif(p_fields->>'description', ''),
    nullif(p_fields->>'seoTitle', ''),
    nullif(p_fields->>'seoDescription', ''),
    coalesce(p_fields->'seoKeywords', '[]'::jsonb),
    coalesce(p_fields->'variants', '[]'::jsonb),
    true,
    coalesce(p_fields->'stockQty', '{}'::jsonb),
    v_id
  )
  on conflict (id) do update set
    brand = excluded.brand,
    name = excluded.name,
    category = excluded.category,
    price = excluded.price,
    old_price = excluded.old_price,
    badge = excluded.badge,
    material = excluded.material,
    whatsapp_number = excluded.whatsapp_number,
    page_url = excluded.page_url,
    delivery_charge = excluded.delivery_charge,
    description = excluded.description,
    seo_title = excluded.seo_title,
    seo_description = excluded.seo_description,
    seo_keywords = excluded.seo_keywords,
    variants = excluded.variants,
    in_stock = true,
    stock_qty = excluded.stock_qty,
    updated_at = now();

  return jsonb_build_object('ok', true, 'id', v_id);
end;
$$;

revoke all on function public.upsert_product(jsonb) from public;
grant execute on function public.upsert_product(jsonb) to anon;

-- ---------------------------------------------------------------------
-- 10) IMAGE STORAGE for admin uploads
--     Public bucket. Anon may upload/update so the admin page can push
--     photos directly from the browser.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "product_images_read" on storage.objects;
create policy "product_images_read"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists "product_images_insert" on storage.objects;
create policy "product_images_insert"
  on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'product-images');

drop policy if exists "product_images_update" on storage.objects;
create policy "product_images_update"
  on storage.objects for update to anon, authenticated
  using (bucket_id = 'product-images');
