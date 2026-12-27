UPDATE edition
SET language = NULL
WHERE language !~ '^[a-z]{2}$';
