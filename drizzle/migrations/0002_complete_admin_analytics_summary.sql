CREATE OR REPLACE FUNCTION public.get_admin_analytics_summary(
  p_start timestamptz DEFAULT NULL,
  p_end timestamptz DEFAULT NULL,
  p_source text DEFAULT 'all',
  p_chart_start timestamptz DEFAULT (now() - interval '7 days'),
  p_chart_end timestamptz DEFAULT now()
) RETURNS jsonb
LANGUAGE sql STABLE SECURITY INVOKER
SET search_path = public
SET statement_timeout = '15s'
AS $function$
WITH period_events AS MATERIALIZED (
  SELECT a.*, p.id AS matched_product_id, p.name, p.brand, lower(p.marketplace) AS marketplace,
    CASE WHEN c.name IS NULL THEN NULL
      WHEN nullif(p.subcategory, '') IS NULL THEN c.name
      ELSE c.name || ' / ' || upper(left(p.subcategory, 1)) || substring(p.subcategory FROM 2)
    END AS category
  FROM public.site_analytics a
  LEFT JOIN public.products p ON p.id::text = a.metadata->>'product_id'
  LEFT JOIN public.categories c ON c.id = p.category_id
  WHERE (p_start IS NULL OR a.created_at >= p_start)
    AND (p_end IS NULL OR a.created_at < p_end)
), product_events AS MATERIALIZED (
  SELECT * FROM period_events
  WHERE event_type IN ('product_click', 'buy_now_click')
    AND (p_source = 'all' OR marketplace = lower(p_source))
), per_visitor_day AS (
  SELECT visitor_id, (created_at AT TIME ZONE 'UTC')::date AS day, count(*) AS events
  FROM period_events WHERE visitor_id IS NOT NULL GROUP BY 1, 2
), top_products AS (
  SELECT metadata->>'product_id' AS product_id,
    coalesce(max(metadata->>'product_name'), max(name), 'Unknown') AS product_name,
    coalesce(max(metadata->>'brand'), max(brand), 'Unknown') AS brand,
    count(*) FILTER (WHERE event_type = 'product_click') AS clicks,
    count(DISTINCT nullif(visitor_id, '')) FILTER (WHERE event_type = 'product_click') AS "uniqueClicks",
    count(*) FILTER (WHERE event_type = 'buy_now_click') AS purchases
  FROM product_events WHERE nullif(metadata->>'product_id', '') IS NOT NULL
  GROUP BY 1
  ORDER BY count(*) FILTER (WHERE event_type = 'product_click') + 2 * count(*) FILTER (WHERE event_type = 'buy_now_click') DESC, product_id
  LIMIT 10
), top_categories AS (
  SELECT category,
    count(*) FILTER (WHERE event_type = 'product_click') AS clicks,
    count(DISTINCT nullif(visitor_id, '')) FILTER (WHERE event_type = 'product_click') AS "uniqueClicks",
    count(*) FILTER (WHERE event_type = 'buy_now_click') AS purchases
  FROM product_events WHERE category IS NOT NULL
  GROUP BY category
  ORDER BY count(*) FILTER (WHERE event_type = 'product_click') + 2 * count(*) FILTER (WHERE event_type = 'buy_now_click') DESC, category
), popular_pages AS (
  SELECT page_path, count(*) AS count FROM period_events WHERE event_type = 'page_view'
  GROUP BY page_path ORDER BY count(*) DESC, page_path LIMIT 5
), chart_events AS MATERIALIZED (
  SELECT a.*, lower(p.marketplace) AS marketplace, (a.created_at AT TIME ZONE 'UTC')::date AS day
  FROM public.site_analytics a
  LEFT JOIN public.products p ON p.id::text = a.metadata->>'product_id'
  WHERE a.created_at >= p_chart_start AND a.created_at < p_chart_end
), chart_counts AS (
  SELECT day,
    count(*) FILTER (WHERE event_type = 'page_view') AS views,
    count(*) FILTER (WHERE event_type = 'product_click' AND (p_source = 'all' OR marketplace = lower(p_source))) AS clicks,
    count(*) FILTER (WHERE event_type = 'buy_now_click' AND (p_source = 'all' OR marketplace = lower(p_source))) AS "buyNow"
  FROM chart_events GROUP BY day
), chart_visitor_days AS (
  SELECT day, visitor_id, count(*) AS events FROM chart_events WHERE visitor_id IS NOT NULL GROUP BY 1, 2
), chart_visitors AS (
  SELECT day, count(*) FILTER (WHERE events <= 200) AS visitors FROM chart_visitor_days GROUP BY day
), days AS (
  SELECT d::date AS day FROM generate_series(
    (p_chart_start AT TIME ZONE 'UTC')::date::timestamp,
    ((p_chart_end - interval '1 microsecond') AT TIME ZONE 'UTC')::date::timestamp,
    interval '1 day') d
), activity AS (
  SELECT days.day AS date, coalesce(c.views, 0) AS views, coalesce(c.clicks, 0) AS clicks,
    coalesce(c."buyNow", 0) AS "buyNow", coalesce(v.visitors, 0) AS "uniqueVisitors"
  FROM days LEFT JOIN chart_counts c USING (day) LEFT JOIN chart_visitors v USING (day)
  ORDER BY days.day
)
SELECT jsonb_build_object(
  'totalViews', (SELECT count(*) FROM period_events WHERE event_type = 'page_view'),
  'totalClicks', (SELECT count(*) FROM product_events WHERE event_type = 'product_click'),
  'buyNowClicks', (SELECT count(*) FROM product_events WHERE event_type = 'buy_now_click'),
  'uniqueVisitors', (SELECT count(DISTINCT visitor_id) FROM per_visitor_day WHERE events <= 200),
  'popularPages', coalesce((SELECT jsonb_agg(to_jsonb(t)) FROM popular_pages t), '[]'::jsonb),
  'topProducts', coalesce((SELECT jsonb_agg(to_jsonb(t)) FROM top_products t), '[]'::jsonb),
  'topCategories', coalesce((SELECT jsonb_agg(to_jsonb(t)) FROM top_categories t), '[]'::jsonb),
  'recentActivity', coalesce((SELECT jsonb_agg(to_jsonb(t)) FROM activity t), '[]'::jsonb)
);
$function$;
REVOKE ALL ON FUNCTION public.get_admin_analytics_summary(timestamptz, timestamptz, text, timestamptz, timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_admin_analytics_summary(timestamptz, timestamptz, text, timestamptz, timestamptz) TO authenticated, service_role;
COMMENT ON FUNCTION public.get_admin_analytics_summary(timestamptz, timestamptz, text, timestamptz, timestamptz) IS 'Complete Statistics aggregation; security invoker preserves admin-only site_analytics RLS. Page views and unique visitors are global; product metrics match source via products.marketplace.';