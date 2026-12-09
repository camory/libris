CREATE TABLE tag_name (
    id   uuid PRIMARY KEY,
    name text NOT NULL
);

CREATE UNIQUE INDEX tag_name_unique ON tag_name (name);

CREATE TABLE reader_tags (
    id         uuid PRIMARY KEY,
    reader_id  uuid NOT NULL REFERENCES reader (id) ON DELETE CASCADE,
    edition_id uuid NOT NULL REFERENCES edition (id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL,
    UNIQUE (reader_id, edition_id)
);

CREATE TABLE tag (
    reader_tags_id uuid NOT NULL REFERENCES reader_tags (id) ON DELETE CASCADE,
    tag_name_id    uuid NOT NULL REFERENCES tag_name (id),
    PRIMARY KEY (reader_tags_id, tag_name_id)
);
