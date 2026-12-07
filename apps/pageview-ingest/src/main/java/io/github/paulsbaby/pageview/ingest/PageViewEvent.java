package io.github.paulsbaby.pageview.ingest;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;

/** A page view as sent by the website's Tracker component. */
public record PageViewEvent(
    @NotBlank @Size(max = 512) @Pattern(regexp = "^/.*", message = "must start with /") String path,
    @Size(max = 1024) String referrer,
    @NotBlank @Size(max = 64) String sessionId,
    @NotNull Instant ts) {}
