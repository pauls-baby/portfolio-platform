package io.github.paulsbaby.pageview.ingest;

import java.time.Instant;

/** The message published to Kafka: the event as received, plus the server's receive time. */
public record IngestedPageView(
    String path, String referrer, String sessionId, Instant ts, Instant receivedAt) {

  static IngestedPageView from(PageViewEvent event, Instant receivedAt) {
    return new IngestedPageView(
        event.path(), event.referrer(), event.sessionId(), event.ts(), receivedAt);
  }
}
