package fr.amory.libris.scenario.dsl

data class Reading(val state: String? = null, val rating: Int? = null)

data class HouseholdReading(val reader: KnownReader, val state: String? = null, val rating: Int? = null)

private data class BookReadings(val myReading: Reading?, val readings: List<HouseholdReading>)

fun Reader.sets(reading: Reading, of: Book): Answer<Reading?> =
  libris.put(this, "/api/v1/me/readings/${of.id}", reading) { body ->
    body.takeIf { it.isNotEmpty() }?.let { read<Reading>(it) }
  }

fun Reader.hasSet(reading: Reading, of: Book) {
  sets(reading, of).value
}

fun Reader.readingOf(book: Book): Reading? =
  libris.get(this, "/api/v1/books/${book.id}") { read<BookReadings>(it) }.value.myReading

fun Reader.householdReadingsOf(book: Book): List<HouseholdReading> =
  libris.get(this, "/api/v1/books/${book.id}") { read<BookReadings>(it) }.value.readings

fun Reader.readings(state: String): List<Book> =
  libris.get(this, "/api/v1/me/readings?state={state}", state) { read<List<Book>>(it) }.value
