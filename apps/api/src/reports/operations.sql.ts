export const operationsSql = `
WITH period AS (
  SELECT $1::date::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh' AS start_at,
         $2::date::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh' AS end_at,
         $3::text AS channel, statement_timestamp() AS viewed_at
), completed AS (
  SELECT o.*, h.completed_at FROM sales_orders o JOIN (
     SELECT order_id,min(occurred_at) AS completed_at FROM sales_order_history
     WHERE action IN ('DELIVERY_COMPLETED','POS_COMPLETED') AND status='COMPLETED'
     GROUP BY order_id
  ) h ON h.order_id=o.id WHERE o.status='COMPLETED'
), period_sales AS (
  SELECT c.* FROM completed c CROSS JOIN period p
  WHERE c.completed_at>=p.start_at AND c.completed_at<p.end_at
), selected_sales AS (
  SELECT s.* FROM period_sales s CROSS JOIN period p WHERE p.channel='ALL' OR p.channel=s.channel
), member_counts AS (
  SELECT account_id,count(*) AS purchases FROM selected_sales WHERE account_id IS NOT NULL GROUP BY account_id
), prior_members AS (
  SELECT c.account_id,max(c.completed_at) AS last_purchase FROM completed c CROSS JOIN period p
  WHERE c.account_id IS NOT NULL AND c.completed_at<p.end_at AND (p.channel='ALL' OR p.channel=c.channel)
  GROUP BY c.account_id
), registry AS (
  SELECT count(*) FILTER(WHERE coalesce(m.registered_at,m.first_observed_at)<p.end_at) AS known_total,
         count(*) FILTER(WHERE m.registered_at>=p.start_at AND m.registered_at<p.end_at) AS new_count,
         count(*) FILTER(WHERE m.registered_at IS NULL) AS undated,
         count(*) FILTER(WHERE m.registered_at IS NULL AND m.first_observed_at>=p.end_at) AS uncertain_total
  FROM member_profiles m CROSS JOIN period p
), purchase AS (
  SELECT coalesce(sum(merchandise_total),0) AS value,count(*) AS count,
    count(account_id) AS member_count,
    count(*) FILTER(WHERE account_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM order_reviews r WHERE r.order_id=selected_sales.id
    )) AS reviewed,
    coalesce(sum(shipping_fee) FILTER(WHERE channel='ONLINE'),0) AS fees
  FROM selected_sales
), channels AS (
  SELECT coalesce(sum(merchandise_total) FILTER(WHERE channel='ONLINE'),0) AS online,
         coalesce(sum(merchandise_total) FILTER(WHERE channel='POS'),0) AS pos
  FROM period_sales
), cohort AS (
  SELECT o.status FROM sales_orders o CROSS JOIN period p
  WHERE o.channel='ONLINE' AND p.channel IN ('ALL','ONLINE') AND o.created_at>=p.start_at AND o.created_at<p.end_at
  UNION ALL
  SELECT s.status FROM period_sales s CROSS JOIN period p WHERE s.channel='POS' AND p.channel IN ('ALL','POS')
), order_counts AS (
  SELECT count(*) AS total,count(*) FILTER(WHERE status='CANCELLED') AS cancelled,
    count(*) FILTER(WHERE status='COMPLETED') AS completed,
    count(*) FILTER(WHERE status='DELIVERY_FAILED') AS failed
  FROM cohort
), delivery AS (
  SELECT avg(extract(epoch FROM d.closed_at-d.started_at)) AS seconds
  FROM delivery_assignments d CROSS JOIN period p
  WHERE d.outcome='DELIVERED' AND p.channel<>'POS' AND d.closed_at>=p.start_at AND d.closed_at<p.end_at
), review_events AS (
  SELECT 'orders' AS kind,r.stars FROM order_reviews r JOIN sales_orders o ON o.id=r.order_id CROSS JOIN period p
  WHERE r.created_at>=p.start_at AND r.created_at<p.end_at AND (p.channel='ALL' OR o.channel=p.channel)
  UNION ALL
  SELECT 'tickets',r.stars FROM support_reviews r CROSS JOIN period p
  WHERE r.created_at>=p.start_at AND r.created_at<p.end_at
), review_stats AS (
  SELECT k.kind,count(r.stars) AS total,avg(r.stars) AS mean,
    count(*) FILTER(WHERE r.stars>=4)::numeric/nullif(count(r.stars),0) AS positive,
    count(*) FILTER(WHERE r.stars<=2)::numeric/nullif(count(r.stars),0) AS negative
  FROM (VALUES ('orders'),('tickets')) k(kind) LEFT JOIN review_events r ON r.kind=k.kind GROUP BY k.kind
), ticket_cohort AS (
  SELECT t.* FROM support_tickets t CROSS JOIN period p WHERE t.created_at>=p.start_at AND t.created_at<p.end_at
), ticket_stats AS (
  SELECT count(*) AS total,count(*) FILTER(WHERE t.status IN ('RESOLVED','CLOSED')) AS resolved,
    avg(extract(epoch FROM response.first_at-t.created_at)) AS response_seconds,
    avg(extract(epoch FROM t.resolved_at-t.created_at)) FILTER(WHERE t.status IN ('RESOLVED','CLOSED')) AS resolution_seconds
  FROM ticket_cohort t LEFT JOIN LATERAL (
    SELECT min(m.created_at) AS first_at FROM support_messages m WHERE m.ticket_id=t.id AND m.sender_id<>t.customer_id
  ) response ON true
), ticket_ratings AS (
  SELECT count(r.ticket_id)::numeric/nullif(count(*),0) AS coverage
  FROM support_tickets t CROSS JOIN period p LEFT JOIN support_reviews r ON r.ticket_id=t.id
  WHERE t.status='CLOSED' AND t.closed_at>=p.start_at AND t.closed_at<p.end_at
), backlog AS (
  SELECT jsonb_object_agg(s.status,(SELECT count(*) FROM support_tickets t WHERE t.status=s.status)) AS counts
  FROM (VALUES ('OPEN'),('IN_PROGRESS'),('WAITING_CUSTOMER'),('RESOLVED')) s(status)
), ledger AS (
  SELECT coalesce(sum(l.points) FILTER(WHERE l.kind='EARN'),0) AS earned,
         coalesce(sum(l.points) FILTER(WHERE l.kind='SPEND'),0) AS spent
  FROM sales_point_ledger l JOIN sales_orders o ON o.id=l.order_id CROSS JOIN period p
  WHERE l.occurred_at>=p.start_at AND l.occurred_at<p.end_at AND (p.channel='ALL' OR p.channel=o.channel)
), held AS (
  SELECT CASE WHEN p.channel='ALL' THEN (SELECT coalesce(sum(held),0) FROM loyalty_accounts)
    ELSE (SELECT coalesce(sum(points),0) FROM sales_orders o WHERE o.channel=p.channel
      AND o.status IN ('PENDING_PAYMENT','READY_FOR_DELIVERY','ASSIGNED','SHIPPING')) END AS points FROM period p
)
SELECT jsonb_build_object(
  'M01',registry.known_total,'M02',registry.new_count,'M03',(SELECT count(*) FROM member_counts),
  'M04',(SELECT count(*) FILTER(WHERE purchases>=2)::numeric/nullif(count(*),0) FROM member_counts),
  'M05',(SELECT count(*) FROM prior_members m WHERE m.last_purchase<p.end_at-interval '2160 hours'),
  'M06',purchase.value::text,'M07',purchase.count,'M08',purchase.value/nullif(purchase.count,0),
  'M09',jsonb_build_object('ONLINE',channels.online/nullif(channels.online+channels.pos,0),
                           'POS',channels.pos/nullif(channels.online+channels.pos,0)),
  'M10',purchase.member_count::numeric/nullif((SELECT count(*) FROM member_counts),0),
  'M11',order_counts.total,'M12',order_counts.cancelled::numeric/nullif(order_counts.total,0),
  'M13',order_counts.completed::numeric/nullif(order_counts.total,0),'M14',order_counts.failed,
  'M15',delivery.seconds,
  'M16',(SELECT jsonb_object_agg(kind,mean) FROM review_stats),
  'M17',(SELECT jsonb_object_agg(kind,positive) FROM review_stats),
  'M18',(SELECT jsonb_object_agg(kind,negative) FROM review_stats),
  'M19',purchase.reviewed::numeric/nullif(purchase.member_count,0),
  'M20',ticket_stats.total,'M21',ticket_stats.resolved::numeric/nullif(ticket_stats.total,0),
  'M22',ticket_stats.response_seconds,'M23',ticket_stats.resolution_seconds,
  'M24',jsonb_build_object('earned',ledger.earned,'spent',ledger.spent),'M25',held.points,
  'M26',ticket_ratings.coverage,'M27',purchase.fees::text,'M28',backlog.counts,
  'viewedAt',p.viewed_at,'undatedProfiles',registry.undated,'uncertainTotalProfiles',registry.uncertain_total
) AS metrics
FROM period p CROSS JOIN registry CROSS JOIN purchase CROSS JOIN channels CROSS JOIN order_counts
CROSS JOIN delivery CROSS JOIN ticket_stats CROSS JOIN ticket_ratings CROSS JOIN backlog CROSS JOIN ledger CROSS JOIN held
`;
