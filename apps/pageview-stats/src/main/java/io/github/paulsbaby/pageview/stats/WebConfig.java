package io.github.paulsbaby.pageview.stats;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/** Lets the website (a different origin) read the statistics from the browser. GET only. */
@Configuration(proxyBeanMethods = false)
class WebConfig implements WebMvcConfigurer {

  private final String[] allowedOrigins;

  WebConfig(@Value("${stats.allowed-origins}") String[] allowedOrigins) {
    this.allowedOrigins = allowedOrigins;
  }

  @Override
  public void addCorsMappings(CorsRegistry registry) {
    registry.addMapping("/stats/**").allowedOrigins(allowedOrigins).allowedMethods("GET");
  }
}
