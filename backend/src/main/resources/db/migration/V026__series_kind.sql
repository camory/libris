ALTER TABLE series ADD COLUMN kind text NOT NULL;

DROP INDEX series_name_unique;

CREATE UNIQUE INDEX series_name_and_kind_unique ON series ((BTRIM(name)) COLLATE ignoring_case_and_accents, kind);
