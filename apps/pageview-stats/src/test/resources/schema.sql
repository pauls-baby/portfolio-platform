-- Test copy of pageview-writer's migration (V1__create_page_views.sql), which owns the real schema.
CREATE TABLE page_views (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    path        VARCHAR(512)  NOT NULL,
    referrer    VARCHAR(1024),
    session_id  VARCHAR(64)   NOT NULL,
    viewed_at   TIMESTAMPTZ   NOT NULL, -- browser's clock
    received_at TIMESTAMPTZ   NOT NULL, -- server's clock: use this for statistics
    -- Kafka delivers "at least once": the same event can arrive twice.
    -- One tab can't view the same page twice in the same millisecond, so this pair identifies an event.
    CONSTRAINT page_views_event_unique UNIQUE (session_id, viewed_at, path)
);

-- For the statistics queries (visits over time, top pages)
CREATE INDEX page_views_received_at_idx ON page_views (received_at);
CREATE INDEX page_views_path_idx ON page_views (path);
