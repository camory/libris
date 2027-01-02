ALTER TABLE series ADD COLUMN kind text;

UPDATE series
SET kind = 'BOOK';

ALTER TABLE series ALTER COLUMN kind SET NOT NULL;

DROP INDEX series_name_unique;

CREATE UNIQUE INDEX series_name_and_kind_unique ON series ((BTRIM(name)) COLLATE ignoring_case_and_accents, kind);
