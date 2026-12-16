BEGIN;

-- Keep raw visitor keys in PostgreSQL. Only service-role callers can request
-- these counts; the underlying table's existing RLS and grants are unchanged.
CREATE OR REPLACE FUNCTION public.get_storefront_visit_stats(
  p_now timestamptz DEFAULT now()
)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $function$
  WITH bounds AS (
    SELECT
      (p_now AT TIME ZONE 'Asia/Seoul')::date AS today,
      date_trunc('hour', p_now AT TIME ZONE 'Asia/Seoul') AS current_hour
  ), visits AS MATERIALIZED (
    SELECT
      v.visited_at AT TIME ZONE 'Asia/Seoul' AS local_at,
      v.visitor_key
    FROM public.storefront_visits AS v
    CROSS JOIN bounds AS b
    WHERE v.visited_at >= ((b.today - 29)::timestamp AT TIME ZONE 'Asia/Seoul')
      AND v.visited_at < ((b.today + 1)::timestamp AT TIME ZONE 'Asia/Seoul')
      AND v.visitor_key <> ''
  ), daily AS (
    SELECT local_at::date AS day,
      count(DISTINCT visitor_key) AS visitors,
      count(*) AS views
    FROM visits
    GROUP BY local_at::date
  ), hourly AS (
    SELECT date_trunc('hour', v.local_at) AS hour,
      count(DISTINCT v.visitor_key) AS visitors,
      count(*) AS views
    FROM visits AS v
    CROSS JOIN bounds AS b
    -- The existing chart includes the current whole hour and its 23 preceding
    -- hours, rather than a rolling interval beginning at the current minute.
    WHERE v.local_at >= b.current_hour - interval '23 hours'
      AND v.local_at < b.current_hour + interval '1 hour'
    GROUP BY date_trunc('hour', v.local_at)
  ), totals AS (
    SELECT
      count(DISTINCT v.visitor_key) FILTER (
        WHERE v.local_at >= b.current_hour - interval '23 hours'
          AND v.local_at < b.current_hour + interval '1 hour'
      ) AS visitors_24h,
      count(*) FILTER (
        WHERE v.local_at >= b.current_hour - interval '23 hours'
          AND v.local_at < b.current_hour + interval '1 hour'
      ) AS views_24h,
      count(DISTINCT v.visitor_key) FILTER (
        WHERE v.local_at::date >= b.today - 6
      ) AS visitors_7d,
      count(*) FILTER (WHERE v.local_at::date >= b.today - 6) AS views_7d,
      count(DISTINCT v.visitor_key) AS visitors_30d,
      count(*) AS views_30d
    FROM visits AS v
    CROSS JOIN bounds AS b
  )
  SELECT jsonb_build_object(
    'days', coalesce((
      SELECT jsonb_agg(jsonb_build_object(
        'key', to_char(day, 'YYYY-MM-DD'),
        'visitors', visitors,
        'views', views
      ) ORDER BY day)
      FROM daily
    ), '[]'::jsonb),
    'hours', coalesce((
      SELECT jsonb_agg(jsonb_build_object(
        'key', to_char(hour, 'YYYY-MM-DD"T"HH24'),
        'visitors', visitors,
        'views', views
      ) ORDER BY hour)
      FROM hourly
    ), '[]'::jsonb),
    'totals', jsonb_build_object(
      '24h', jsonb_build_object('visitors', visitors_24h, 'views', views_24h),
      '7d', jsonb_build_object('visitors', visitors_7d, 'views', views_7d),
      '30d', jsonb_build_object('visitors', visitors_30d, 'views', views_30d)
    )
  )
  FROM totals;
$function$;

REVOKE ALL ON FUNCTION public.get_storefront_visit_stats(timestamptz) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_storefront_visit_stats(timestamptz) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_storefront_visit_stats(timestamptz) TO service_role;

COMMENT ON FUNCTION public.get_storefront_visit_stats(timestamptz) IS
  'Service-only aggregate visitor statistics, KST calendar days and 24 whole-hour buckets. No visitor keys returned.';

COMMIT;
