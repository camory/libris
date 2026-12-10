DROP INDEX tag_name_unique;

CREATE UNIQUE INDEX tag_name_unique ON tag_name ((BTRIM(name)) COLLATE ignoring_case_and_accents);
