package io.github.paulsbaby.pageview.ingest;

import io.micrometer.observation.ObservationPredicate;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.server.observation.ServerRequestObservationContext;

@Configuration(proxyBeanMethods = false)
class ObservabilityConfig {

  /** Don't trace or time Kubernetes health checks: they run every few seconds and would drown real traffic. */
  @Bean
  ObservationPredicate skipActuatorObservations() {
    return (name, context) ->
        !(context instanceof ServerRequestObservationContext request
            && request.getCarrier().getRequestURI().startsWith("/actuator"));
  }
}
