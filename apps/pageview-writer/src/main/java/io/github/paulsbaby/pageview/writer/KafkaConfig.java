package io.github.paulsbaby.pageview.writer;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.listener.DefaultErrorHandler;
import org.springframework.util.backoff.FixedBackOff;

@Configuration(proxyBeanMethods = false)
class KafkaConfig {

  /**
   * If storing fails (for example PostgreSQL is down), retry the same message every 5 seconds until
   * it works. Spring's default gives up after 10 quick attempts and skips the message, which would
   * lose data during a short database outage. Messages are only committed once stored.
   */
  @Bean
  DefaultErrorHandler kafkaErrorHandler() {
    return new DefaultErrorHandler(new FixedBackOff(5_000L, FixedBackOff.UNLIMITED_ATTEMPTS));
  }
}
