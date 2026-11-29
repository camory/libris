ALTER TABLE reading ADD COLUMN state_set_at timestamptz;

UPDATE reading
SET state_set_at = reading.created_at;

ALTER TABLE reading ALTER COLUMN state_set_at SET NOT NULL;
