package io.github.paulsbaby.pageview.writer;

import java.time.ZoneOffset;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class PageViewRepository {

  private final JdbcClient jdbc;

  public PageViewRepository(JdbcClient jdbc) {
    this.jdbc = jdbc;
  }

  /**
   * Stores a page view. A duplicate (same session, page and time) is silently ignored, which makes
   * re-delivered Kafka messages harmless.
   *
   * @return true if a row was inserted, false if it was a duplicate
   */
  public boolean save(PageView view) {
    int rows =
        jdbc.sql(
                """
                INSERT INTO page_views (path, referrer, session_id, viewed_at, received_at)
                VALUES (:path, :referrer, :sessionId, :viewedAt, :receivedAt)
                ON CONFLICT (session_id, viewed_at, path) DO NOTHING
                """)
            .param("path", view.path())
            .param("referrer", view.referrer())
            .param("sessionId", view.sessionId())
            .param("viewedAt", view.ts().atOffset(ZoneOffset.UTC))
            .param("receivedAt", view.receivedAt().atOffset(ZoneOffset.UTC))
            .update();
    return rows == 1;
  }
}
