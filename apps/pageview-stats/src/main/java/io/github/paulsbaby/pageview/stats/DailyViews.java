package io.github.paulsbaby.pageview.stats;

import java.time.LocalDate;

/** Page views on one day (UTC). */
public record DailyViews(LocalDate day, long views) {}
