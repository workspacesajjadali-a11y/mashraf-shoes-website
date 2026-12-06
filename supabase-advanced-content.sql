-- =====================================================================
-- M ASHRAF SHOES — ADVANCED PRODUCT CONTENT MIGRATION
-- Additive & backward compatible. Safe to re-run. No data deleted.
-- Adds one JSONB column `content` to hold advanced fields:
--   faqs, features, highlights, specifications, size_chart, tags,
--   urdu_keywords, image_metadata, social, seo (advanced), occasions,
--   care_instructions, delivery_information, styling_recommendations.
-- =====================================================================

alter table public.products add column if not exists content jsonb not null default '{}'::jsonb;

-- upsert_product: also persist content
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
    seo_title, seo_description, seo_keywords, variants, in_stock, stock_qty,
    content, sort_order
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
    coalesce(p_fields->'content', '{}'::jsonb),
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
    content = excluded.content,
    updated_at = now();

  return jsonb_build_object('ok', true, 'id', v_id);
end;
$$;

revoke all on function public.upsert_product(jsonb) from public;
grant execute on function public.upsert_product(jsonb) to anon;

-- save_product: allow content updates without touching others
create or replace function public.save_product(p_id bigint, p_fields jsonb)
returns jsonb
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
    content = case when p_fields ? 'content' then p_fields->'content' else content end,
    updated_at = now()
  where id = p_id;
  return jsonb_build_object('ok', true, 'id', p_id);
end;
$$;

revoke all on function public.save_product(bigint, jsonb) from public;
grant execute on function public.save_product(bigint, jsonb) to anon;
