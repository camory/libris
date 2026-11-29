CREATE TABLE reading (
    id         uuid PRIMARY KEY,
    reader_id  uuid NOT NULL REFERENCES reader (id) ON DELETE CASCADE,
    edition_id uuid NOT NULL REFERENCES edition (id) ON DELETE CASCADE,
    state      text,
    rating     integer,
    created_at timestamptz NOT NULL,
    UNIQUE (reader_id, edition_id)
);
