package io.github.paulsbaby.pageview.stats;

import java.time.Duration;
import java.util.List;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Public, read-only statistics. Responses may be cached for 60 s by browsers and proxies: the
 * numbers don't need to be live to the second, and caching protects the database.
 */
@RestController
@RequestMapping("/stats")
public class StatsController {

  static final int MAX_DAYS = 365;
  static final int MAX_LIMIT = 50;
  private static final CacheControl CACHE = CacheControl.maxAge(Duration.ofSeconds(60)).cachePublic();

  private final StatsRepository repository;

  public StatsController(StatsRepository repository) {
    this.repository = repository;
  }

  @GetMapping("/summary")
  public ResponseEntity<Summary> summary() {
    return ResponseEntity.ok().cacheControl(CACHE).body(repository.summary());
  }

  @GetMapping("/daily")
  public ResponseEntity<List<DailyViews>> daily(@RequestParam(defaultValue = "30") int days) {
    // Out-of-range values are clamped instead of rejected, so the API can't be asked for huge scans
    return ResponseEntity.ok().cacheControl(CACHE).body(repository.daily(Math.clamp(days, 1, MAX_DAYS)));
  }

  @GetMapping("/top-pages")
  public ResponseEntity<List<PageCount>> topPages(
      @RequestParam(defaultValue = "30") int days, @RequestParam(defaultValue = "10") int limit) {
    return ResponseEntity.ok()
        .cacheControl(CACHE)
        .body(repository.topPages(Math.clamp(days, 1, MAX_DAYS), Math.clamp(limit, 1, MAX_LIMIT)));
  }
}
