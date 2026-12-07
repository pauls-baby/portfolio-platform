package io.github.paulsbaby.pageview.stats;

import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

/** Read-only queries on page_views. All time ranges use the server's receive time. */
@Repository
public class StatsRepository {

  private final JdbcClient jdbc;

  public StatsRepository(JdbcClient jdbc) {
    this.jdbc = jdbc;
  }

  public Summary summary() {
    return jdbc.sql(
            """
            SELECT count(*)                                                        AS total_views,
                   count(DISTINCT session_id)                                      AS unique_sessions,
                   count(*) FILTER (WHERE received_at >= now() - interval '24 hours') AS views_last24_hours
            FROM page_views
            """)
        .query(Summary.class)
        .single();
  }

  /** One entry per day for the last {@code days} days, including days without views (0). */
  public List<DailyViews> daily(int days) {
    return jdbc.sql(
            """
            WITH days AS (
              SELECT generate_series(current_date - (:days - 1), current_date, interval '1 day')::date AS day
            )
            SELECT d.day, count(p.id) AS views
            FROM days d
            LEFT JOIN page_views p
              ON p.received_at >= d.day AND p.received_at < d.day + 1
            GROUP BY d.day
            ORDER BY d.day
            """)
        .param("days", days)
        .query(DailyViews.class)
        .list();
  }

  /** Most viewed paths in the last {@code days} days. */
  public List<PageCount> topPages(int days, int limit) {
    return jdbc.sql(
            """
            SELECT path, count(*) AS views
            FROM page_views
            WHERE received_at >= now() - make_interval(days => :days)
            GROUP BY path
            ORDER BY views DESC, path
            LIMIT :limit
            """)
        .param("days", days)
        .param("limit", limit)
        .query(PageCount.class)
        .list();
  }
}
