package io.github.paulsbaby.pageview.stats;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

import org.junit.jupiter.api.Test;

/** Plain unit tests: out-of-range parameters are clamped before they reach the database. */
class StatsControllerTest {

  private final StatsRepository repository = mock(StatsRepository.class);
  private final StatsController controller = new StatsController(repository);

  @Test
  void dailyClampsDays() {
    controller.daily(100_000);
    verify(repository).daily(StatsController.MAX_DAYS);

    controller.daily(-5);
    verify(repository).daily(1);
  }

  @Test
  void topPagesClampsDaysAndLimit() {
    controller.topPages(0, 1_000);
    verify(repository).topPages(1, StatsController.MAX_LIMIT);
  }
}
