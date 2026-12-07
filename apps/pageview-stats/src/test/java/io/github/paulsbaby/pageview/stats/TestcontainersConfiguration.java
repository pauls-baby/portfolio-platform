package io.github.paulsbaby.pageview.stats;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;

/** Real PostgreSQL in a throwaway container for the tests. */
@TestConfiguration(proxyBeanMethods = false)
class TestcontainersConfiguration {

  // Same version as compose.yaml, so tests run against what we deploy (not a moving "latest")
  @Bean
  @ServiceConnection
  PostgreSQLContainer postgresContainer() {
    return new PostgreSQLContainer(DockerImageName.parse("postgres:17-alpine"));
  }
}
