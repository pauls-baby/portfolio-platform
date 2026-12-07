package io.github.paulsbaby.pageview.stats;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;

/** Runs the real SQL against PostgreSQL in a container; the table comes from test schema.sql. */
@SpringBootTest(properties = "spring.sql.init.mode=always")
@Import(TestcontainersConfiguration.class)
class StatsRepositoryTests {

  @Autowired StatsRepository repository;
  @Autowired JdbcClient jdbc;

  @BeforeEach
  void seed() {
    jdbc.sql("TRUNCATE page_views").update();
    view("/", "s1", 1); // 1 hour ago
    view("/", "s2", 2);
    view("/projects", "s1", 3);
    view("/", "s3", 24 * 3); // 3 days ago
    view("/old", "s4", 24 * 40); // 40 days ago
  }

  @Test
  void summaryCountsEverything() {
    assertThat(repository.summary()).isEqualTo(new Summary(5, 4, 3));
  }

  @Test
  void dailyHasOneEntryPerDayIncludingEmptyDays() {
    var days = repository.daily(7);

    assertThat(days).hasSize(7);
    assertThat(days.getLast().day()).isEqualTo(dbToday());
    assertThat(days.stream().mapToLong(DailyViews::views).sum()).isEqualTo(4); // the 40-day-old view is outside
  }

  @Test
  void topPagesAreOrderedByViews() {
    assertThat(repository.topPages(30, 10))
        .containsExactly(new PageCount("/", 3), new PageCount("/projects", 1));
  }

  @Test
  void topPagesRespectsLimit() {
    assertThat(repository.topPages(30, 1)).containsExactly(new PageCount("/", 3));
  }

  private void view(String path, String session, int hoursAgo) {
    jdbc.sql(
            """
            INSERT INTO page_views (path, session_id, viewed_at, received_at)
            VALUES (:path, :session, now() - make_interval(hours => :h), now() - make_interval(hours => :h))
            """)
        .param("path", path)
        .param("session", session)
        .param("h", hoursAgo)
        .update();
  }

  private LocalDate dbToday() {
    return jdbc.sql("SELECT current_date").query(LocalDate.class).single();
  }
}
