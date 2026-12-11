ALTER TABLE edition ADD COLUMN tag_text text;

UPDATE edition
SET tag_text = (
    SELECT STRING_AGG(DISTINCT tag_name.name, ' ')
    FROM reader_tags
    JOIN tag ON tag.reader_tags_id = reader_tags.id
    JOIN tag_name ON tag_name.id = tag.tag_name_id
    WHERE reader_tags.edition_id = edition.id
);

ALTER TABLE edition
    ALTER COLUMN search_vector SET EXPRESSION AS (
        TO_TSVECTOR('words_ignoring_case_and_accents'::regconfig, search_text || ' ' || COALESCE(tag_text, ''))
            || CASE WHEN volume_number IS NULL THEN ''::tsvector ELSE ARRAY_TO_TSVECTOR(ARRAY['#' || volume_number]) END
    );

DROP INDEX edition_search_trigrams;

CREATE INDEX edition_search_trigrams ON edition
    USING GIN (WITHOUT_ACCENTS(search_text || ' ' || COALESCE(tag_text, '')) gin_trgm_ops);
