package io.github.paulsbaby.pageview.writer;

import java.time.Instant;

/** A page view as published to Kafka by pageview-ingest. */
public record PageView(
    String path, String referrer, String sessionId, Instant ts, Instant receivedAt) {

  /** pageview-ingest validates events, but a writer must not trust its input blindly. */
  boolean isComplete() {
    return path != null && sessionId != null && ts != null && receivedAt != null;
  }
}
