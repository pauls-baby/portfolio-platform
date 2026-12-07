package io.github.paulsbaby.pageview.writer;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.testcontainers.kafka.KafkaContainer;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;

/** Real Kafka and PostgreSQL in throwaway containers for the tests. */
@TestConfiguration(proxyBeanMethods = false)
class TestcontainersConfiguration {

  // Same versions as compose.yaml, so tests run against what we deploy (not a moving "latest")
  @Bean
  @ServiceConnection
  KafkaContainer kafkaContainer() {
    return new KafkaContainer(DockerImageName.parse("apache/kafka-native:4.0.0"));
  }

  @Bean
  @ServiceConnection
  PostgreSQLContainer postgresContainer() {
    return new PostgreSQLContainer(DockerImageName.parse("postgres:17-alpine"));
  }

  // Create the topic before the listener starts (in compose, kafka-init does this)
  @Bean
  NewTopic pageViewsTopic() {
    return new NewTopic("page-views", 3, (short) 1);
  }
}
