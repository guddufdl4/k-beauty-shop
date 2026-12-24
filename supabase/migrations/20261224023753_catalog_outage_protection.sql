-- Server-only aggregate: no new browser grants and no RLS bypass.
set lock_timeout = '3s';
create or replace function public.storefront_category_product_counts()
returns table (category_id uuid, product_count bigint)
language sql stable security invoker
set search_path = ''
as $$
  select p.category_id, count(*)
  from public.products p
  join public.categories c on c.id = p.category_id and c.is_active = true
  where p.status = 'active' and p.deleted_at is null and p.image_url is not null
  group by p.category_id;
$$;
revoke all on function public.storefront_category_product_counts() from public, anon, authenticated;
grant execute on function public.storefront_category_product_counts() to service_role;
