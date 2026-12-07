package io.github.paulsbaby.pageview.ingest;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.contains;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import jakarta.validation.Validation;
import java.util.concurrent.CompletableFuture;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.kafka.core.KafkaTemplate;
import tools.jackson.databind.json.JsonMapper;

/** Plain unit tests: no Spring context and no Kafka broker needed. */
class EventControllerTest {

  private KafkaTemplate<String, String> kafka;
  private EventController controller;

  @BeforeEach
  @SuppressWarnings("unchecked")
  void setUp() {
    kafka = mock(KafkaTemplate.class);
    when(kafka.send(anyString(), anyString(), anyString()))
        .thenReturn(CompletableFuture.completedFuture(null));
    controller =
        new EventController(
            JsonMapper.builder().build(),
            Validation.buildDefaultValidatorFactory().getValidator(),
            kafka,
            "page-views");
  }

  @Test
  void validEventIsAcceptedAndPublishedBySession() {
    String body =
        """
        {"path":"/","referrer":null,"sessionId":"abc-123","ts":"2026-12-07T10:00:00Z"}
        """;

    var response = controller.ingest(body);

    assertThat(response.getStatusCode()).isEqualTo(HttpStatus.ACCEPTED);
    verify(kafka).send(eq("page-views"), eq("abc-123"), contains("\"receivedAt\""));
  }

  @Test
  void malformedJsonIsRejected() {
    assertThat(controller.ingest("{not json").getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    verifyNoInteractions(kafka);
  }

  @Test
  void missingFieldsAreRejected() {
    assertThat(controller.ingest("{\"path\":\"/\"}").getStatusCode())
        .isEqualTo(HttpStatus.BAD_REQUEST);
    verifyNoInteractions(kafka);
  }

  @Test
  void pathMustStartWithSlash() {
    String body =
        """
        {"path":"https://evil.example","sessionId":"abc","ts":"2026-12-07T10:00:00Z"}
        """;
    assertThat(controller.ingest(body).getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    verifyNoInteractions(kafka);
  }

  @Test
  void oversizedBodyIsRejected() {
    String body = "x".repeat(EventController.MAX_BODY_CHARS + 1);
    assertThat(controller.ingest(body).getStatusCode()).isEqualTo(HttpStatus.CONTENT_TOO_LARGE);
    verifyNoInteractions(kafka);
  }

  @Test
  void kafkaFailureStillAnswersAccepted() {
    when(kafka.send(anyString(), anyString(), any()))
        .thenReturn(CompletableFuture.failedFuture(new RuntimeException("broker down")));
    String body =
        """
        {"path":"/","sessionId":"abc","ts":"2026-12-07T10:00:00Z"}
        """;
    assertThat(controller.ingest(body).getStatusCode()).isEqualTo(HttpStatus.ACCEPTED);
  }
}
