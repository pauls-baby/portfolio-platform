package io.github.paulsbaby.pageview.stats;

/** Overall numbers for the whole site. */
public record Summary(long totalViews, long uniqueSessions, long viewsLast24Hours) {}
