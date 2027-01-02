ALTER TABLE series ADD COLUMN kind text;

UPDATE series
SET kind = COALESCE(
      (
        SELECT edition.kind
        FROM edition
        WHERE edition.series_id = series.id
        GROUP BY edition.kind
        ORDER BY COUNT(*) DESC, ARRAY_POSITION(ARRAY['BOOK', 'BD', 'MANGA'], edition.kind)
        LIMIT 1
      ),
      'BOOK'
    );

ALTER TABLE series ALTER COLUMN kind SET NOT NULL;

DROP INDEX series_name_unique;

CREATE UNIQUE INDEX series_name_and_kind_unique ON series ((BTRIM(name)) COLLATE ignoring_case_and_accents, kind);

INSERT INTO series (id, name, kind)
SELECT UUIDV7(), series.name, edition.kind
FROM series
JOIN edition ON edition.series_id = series.id
WHERE edition.kind <> series.kind
GROUP BY series.id, series.name, edition.kind;

UPDATE edition
SET series_id = series_of_its_kind.id
FROM series AS mixed_series
JOIN series AS series_of_its_kind ON series_of_its_kind.name = mixed_series.name
WHERE mixed_series.id = edition.series_id
  AND mixed_series.kind <> edition.kind
  AND series_of_its_kind.kind = edition.kind;
