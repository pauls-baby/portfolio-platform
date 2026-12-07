package io.github.paulsbaby.pageview.writer;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.kafka.core.KafkaTemplate;

/** Runs against real PostgreSQL and Kafka containers (see TestcontainersConfiguration). */
@SpringBootTest
@Import(TestcontainersConfiguration.class)
class PageViewListenerTests {

  @Autowired PageViewListener listener;
  @Autowired JdbcClient jdbc;
  @Autowired KafkaTemplate<String, String> kafka;

  @BeforeEach
  void emptyTable() {
    jdbc.sql("TRUNCATE page_views").update();
  }

  @Test
  void storesPageView() {
    listener.onMessage(message("s1", "/", "2026-12-07T10:00:00Z"));

    var row =
        jdbc.sql("SELECT path, session_id FROM page_views WHERE session_id = 's1'")
            .query((rs, n) -> rs.getString("path") + "|" + rs.getString("session_id"))
            .single();
    assertThat(row).isEqualTo("/|s1");
  }

  @Test
  void duplicateIsStoredOnce() {
    String message = message("s2", "/", "2026-12-07T10:00:00Z");
    listener.onMessage(message);
    listener.onMessage(message); // Kafka re-delivery

    assertThat(count("s2")).isEqualTo(1);
  }

  @Test
  void malformedMessageIsSkipped() {
    listener.onMessage("{not json");
    assertThat(count(null)).isZero();
  }

  @Test
  void incompleteMessageIsSkipped() {
    listener.onMessage("{\"path\":\"/\"}");
    assertThat(count(null)).isZero();
  }

  @Test
  void consumesFromKafkaEndToEnd() throws Exception {
    kafka.send("page-views", "s3", message("s3", "/projects", "2026-12-07T11:00:00Z")).get();

    // The listener picks it up asynchronously: wait up to 30 s for the row
    Instant deadline = Instant.now().plus(Duration.ofSeconds(30));
    while (count("s3") == 0 && Instant.now().isBefore(deadline)) {
      Thread.sleep(250);
    }
    assertThat(count("s3")).isEqualTo(1);
  }

  private long count(String sessionId) {
    if (sessionId == null) {
      return jdbc.sql("SELECT count(*) FROM page_views").query(Long.class).single();
    }
    return jdbc.sql("SELECT count(*) FROM page_views WHERE session_id = :s")
        .param("s", sessionId)
        .query(Long.class)
        .single();
  }

  private static String message(String sessionId, String path, String ts) {
    return """
        {"path":"%s","referrer":null,"sessionId":"%s","ts":"%s","receivedAt":"%s"}
        """
        .formatted(path, sessionId, ts, ts);
  }
}
