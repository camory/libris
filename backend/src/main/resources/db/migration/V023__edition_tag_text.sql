ALTER TABLE edition ADD COLUMN tag_text text;

ALTER TABLE edition
    ALTER COLUMN search_vector SET EXPRESSION AS (
        TO_TSVECTOR('words_ignoring_case_and_accents'::regconfig, search_text || ' ' || COALESCE(tag_text, ''))
            || CASE WHEN volume_number IS NULL THEN ''::tsvector ELSE ARRAY_TO_TSVECTOR(ARRAY['#' || volume_number]) END
    );

DROP INDEX edition_search_trigrams;

CREATE INDEX edition_search_trigrams ON edition
    USING GIN (WITHOUT_ACCENTS(search_text || ' ' || COALESCE(tag_text, '')) gin_trgm_ops);
