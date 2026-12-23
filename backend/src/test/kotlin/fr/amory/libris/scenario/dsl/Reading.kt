package fr.amory.libris.scenario.dsl

data class Reading(val state: String? = null, val rating: Int? = null)

data class HouseholdReading(val reader: KnownReader, val state: String? = null, val rating: Int? = null)

private data class EditionReadings(val myReading: Reading?, val readings: List<HouseholdReading>)

fun Reader.sets(reading: Reading, of: Edition): Answer<Reading?> =
  libris.put(this, "/api/v1/me/readings/${of.id}", reading) { body ->
    body.takeIf { it.isNotEmpty() }?.let { read<Reading>(it) }
  }

fun Reader.hasSet(reading: Reading, of: Edition) {
  sets(reading, of).value
}

fun Reader.readingOf(edition: Edition): Reading? =
  libris.get(this, "/api/v1/books/${edition.id}") { read<EditionReadings>(it) }.value.myReading

fun Reader.householdReadingsOf(edition: Edition): List<HouseholdReading> =
  libris.get(this, "/api/v1/books/${edition.id}") { read<EditionReadings>(it) }.value.readings

fun Reader.readings(state: String): List<Edition> =
  libris.get(this, "/api/v1/me/readings?state={state}", state) { read<List<Edition>>(it) }.value
