package io.github.paulsbaby.pageview.writer;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.json.JsonMapper;

/** Reads page views from Kafka and stores them in PostgreSQL. */
@Component
public class PageViewListener {

  private static final Logger log = LoggerFactory.getLogger(PageViewListener.class);

  private final JsonMapper json;
  private final PageViewRepository repository;

  public PageViewListener(JsonMapper json, PageViewRepository repository) {
    this.json = json;
    this.repository = repository;
  }

  @KafkaListener(topics = "${writer.topic}")
  public void onMessage(String message) {
    PageView view;
    try {
      view = json.readValue(message, PageView.class);
    } catch (JacksonException e) {
      // A broken message would fail forever: log it and move on instead of blocking the partition
      log.warn("Skipping malformed message: {}", e.getMessage());
      return;
    }
    if (view == null || !view.isComplete()) {
      log.warn("Skipping incomplete page view");
      return;
    }
    // Database errors are NOT caught here: they go to the error handler in KafkaConfig, which retries
    if (!repository.save(view)) {
      log.debug("Ignored duplicate page view for session {}", view.sessionId());
    }
  }
}
