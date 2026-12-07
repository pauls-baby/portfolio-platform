package io.github.paulsbaby.pageview.ingest;

import jakarta.validation.Validator;
import java.time.Instant;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.json.JsonMapper;

/**
 * Receives page-view events and publishes them to Kafka.
 *
 * <p>The website sends events with navigator.sendBeacon as text/plain (no CORS preflight), so the
 * body is read as a String and parsed here. Publishing is fire-and-forget: the browser never reads
 * the response, and losing a page view now and then is acceptable for analytics.
 */
@RestController
public class EventController {

  static final int MAX_BODY_CHARS = 4096;
  private static final Logger log = LoggerFactory.getLogger(EventController.class);

  private final JsonMapper json;
  private final Validator validator;
  private final KafkaTemplate<String, String> kafka;
  private final String topic;

  public EventController(
      JsonMapper json,
      Validator validator,
      KafkaTemplate<String, String> kafka,
      @Value("${ingest.topic}") String topic) {
    this.json = json;
    this.validator = validator;
    this.kafka = kafka;
    this.topic = topic;
  }

  @PostMapping(
      path = "/events",
      consumes = {MediaType.TEXT_PLAIN_VALUE, MediaType.APPLICATION_JSON_VALUE})
  public ResponseEntity<Void> ingest(@RequestBody String body) {
    if (body.length() > MAX_BODY_CHARS) {
      return ResponseEntity.status(HttpStatus.CONTENT_TOO_LARGE).build();
    }

    PageViewEvent event;
    try {
      event = json.readValue(body, PageViewEvent.class);
    } catch (JacksonException e) {
      return ResponseEntity.badRequest().build();
    }
    if (event == null || !validator.validate(event).isEmpty()) {
      return ResponseEntity.badRequest().build();
    }

    String message = json.writeValueAsString(IngestedPageView.from(event, Instant.now()));
    // Keyed by session, so one visitor's events stay in order on the same partition
    kafka
        .send(topic, event.sessionId(), message)
        .whenComplete(
            (result, error) -> {
              if (error != null) {
                log.warn("Could not publish page view to Kafka: {}", error.getMessage());
              }
            });
    return ResponseEntity.accepted().build();
  }
}
