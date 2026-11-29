package fr.amory.libris.library.application.reading

import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind.MANGA
import fr.amory.libris.bibliography.domain.SeriesEntry
import fr.amory.libris.bibliography.domain.edition.Edition
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.domain.series.Series
import fr.amory.libris.bibliography.domain.series.SeriesId
import fr.amory.libris.bibliography.domain.series.SeriesVolume
import fr.amory.libris.bibliography.fixture.EditionsInMemory
import fr.amory.libris.bibliography.fixture.SeriesInMemory
import fr.amory.libris.library.application.ReaderBookshelf
import fr.amory.libris.library.application.catalogue.HeldEdition
import fr.amory.libris.library.application.lookup.CopyOnBookshelf
import fr.amory.libris.library.domain.bookshelf.Bookshelf
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.bookshelf.BookshelfName
import fr.amory.libris.library.domain.bookshelf.Membership
import fr.amory.libris.library.domain.bookshelf.MembershipRole.OWNER
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.reading.Reading
import fr.amory.libris.library.domain.reading.ReadingId
import fr.amory.libris.library.domain.reading.ReadingState.READING
import fr.amory.libris.library.fixture.BookshelvesInMemory
import fr.amory.libris.library.fixture.CopiesInMemory
import fr.amory.libris.library.fixture.ReadingsInMemory
import fr.amory.libris.library.fixture.bookshelfOf
import fr.amory.libris.library.fixture.copyOn
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import java.time.Instant

class ListReadingsTest {
  private val readings = ReadingsInMemory()
  private val editions = EditionsInMemory().also { repository ->
    listOf(ROMANCE_DAWN, BAGGY, PIEGE).forEach { repository.insert(it) }
  }
  private val seriesRepository = SeriesInMemory().also { it.findOrInsert(ONE_PIECE) }
  private val bookshelves = BookshelvesInMemory()
  private val copies = CopiesInMemory()
  private val listReadings = ListReadings(readings, editions, seriesRepository, bookshelves, copies)

  @Test
  fun `a reading of the state is listed as its edition, with its series and the reader's copies alone`() {
    // Given
    val leasBookshelf = bookshelfOf("Bibliothèque de Léa", Membership(LEA, OWNER))
    val samsBookshelf = bookshelfOf("Bibliothèque de Sam", Membership(SAM, OWNER))
    val leasCopy = copyOn(leasBookshelf, ROMANCE_DAWN.id).also { copies.insert(it) }
    copies.insert(copyOn(samsBookshelf, ROMANCE_DAWN.id))
    readings.insert(Reading(ReadingId.new(), LEA, ROMANCE_DAWN.id, READING, null, SET_AT, SET_AT))

    // When
    val listed = listReadings(LEA, READING)

    // Then
    listed shouldBe listOf(
      HeldEdition(
        ROMANCE_DAWN,
        SeriesEntry("One piece", 1),
        listOf(CopyOnBookshelf(leasCopy.id, ReaderBookshelf(leasBookshelf.id, "Bibliothèque de Léa", OWNER))),
      ),
    )
  }

  @Test
  fun `the readings of the state are listed the last state set first`() {
    // Given
    val leasBookshelf = bookshelfOf("Bibliothèque de Léa", Membership(LEA, OWNER))
    listOf(ROMANCE_DAWN, BAGGY, PIEGE).forEach { copies.insert(copyOn(leasBookshelf, it.id)) }
    readings.insert(Reading(ReadingId.new(), LEA, BAGGY.id, READING, null, SET_AT, SET_AT))
    readings.insert(Reading(ReadingId.new(), LEA, PIEGE.id, READING, null, SET_AT, SET_AT.plusSeconds(60)))
    readings.insert(Reading(ReadingId.new(), LEA, ROMANCE_DAWN.id, READING, null, SET_AT, SET_AT.plusSeconds(120)))

    // When
    val listed = listReadings(LEA, READING)

    // Then
    listed.map { it.edition } shouldBe listOf(ROMANCE_DAWN, PIEGE, BAGGY)
  }

  @Test
  fun `a reading of the state whose edition has no copy is not listed`() {
    // Given
    val leasBookshelf = bookshelfOf("Bibliothèque de Léa", Membership(LEA, OWNER))
    copies.insert(copyOn(leasBookshelf, ROMANCE_DAWN.id))
    readings.insert(Reading(ReadingId.new(), LEA, BAGGY.id, READING, null, SET_AT, SET_AT))
    readings.insert(Reading(ReadingId.new(), LEA, ROMANCE_DAWN.id, READING, null, SET_AT, SET_AT))

    // When
    val listed = listReadings(LEA, READING)

    // Then
    listed.map { it.edition } shouldBe listOf(ROMANCE_DAWN)
  }

  @Test
  fun `a reading of the state whose edition's only copy is on another reader's bookshelf is not listed`() {
    // Given
    val samsBookshelf = bookshelfOf("Bibliothèque de Sam", Membership(SAM, OWNER))
    copies.insert(copyOn(samsBookshelf, ROMANCE_DAWN.id))
    readings.insert(Reading(ReadingId.new(), LEA, ROMANCE_DAWN.id, READING, null, SET_AT, SET_AT))

    // When
    val listed = listReadings(LEA, READING)

    // Then
    listed shouldBe emptyList()
  }

  private fun bookshelfOf(name: String, vararg memberships: Membership): Bookshelf =
    bookshelfOf(BookshelfId.new(), BookshelfName(name), memberships.toList()).also { bookshelves.insert(it) }
}

private val ONE_PIECE = Series(SeriesId.new(), "One piece")

private val ROMANCE_DAWN = Edition(
  id = EditionId.new(),
  isbn = null,
  kind = MANGA,
  title = "Romance dawn",
  subtitle = null,
  contributions = Contributions.of(emptyList()),
  seriesVolume = SeriesVolume(ONE_PIECE.id, 1),
  collection = null,
  publisher = null,
  publicationYear = null,
  language = null,
  pageCount = null,
  summary = null,
  coverName = null,
)

private val BAGGY = ROMANCE_DAWN.copy(
  id = EditionId.new(),
  title = "Aux prises avec Baggy et ses hommes",
  seriesVolume = SeriesVolume(ONE_PIECE.id, 2),
)

private val PIEGE = ROMANCE_DAWN.copy(
  id = EditionId.new(),
  title = "Piège",
  seriesVolume = SeriesVolume(ONE_PIECE.id, 3),
)

private val LEA = ReaderId.new()

private val SAM = ReaderId.new()

private val SET_AT = Instant.parse("2026-11-29T09:30:00Z")
