package fr.amory.libris.library.infrastructure.persistence

import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind.MANGA
import fr.amory.libris.bibliography.domain.edition.Edition
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.fixture.isbnOf
import fr.amory.libris.bibliography.infrastructure.persistence.JdbcEditionRepository
import fr.amory.libris.fixture.JdbcSliceTest
import fr.amory.libris.library.domain.reader.Reader
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.reading.Rating
import fr.amory.libris.library.domain.reading.Reading
import fr.amory.libris.library.domain.reading.ReadingId
import fr.amory.libris.library.domain.reading.ReadingState.FINISHED
import fr.amory.libris.library.domain.reading.ReadingState.READING
import fr.amory.libris.library.domain.reading.ReadingState.TO_READ
import fr.amory.libris.library.fixture.readerNamed
import io.kotest.assertions.throwables.shouldThrow
import io.kotest.matchers.collections.shouldContainExactlyInAnyOrder
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.dao.DataIntegrityViolationException
import java.time.Instant

@JdbcSliceTest
class JdbcReadingRepositoryTest @Autowired constructor(
  private val readings: JdbcReadingRepository,
  private val readers: JdbcReaderRepository,
  private val editions: JdbcEditionRepository) {
  @Test
  fun `a reading inserted is found by its reader and its edition`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val edition = romanceDawn()
    val reading = Reading(ReadingId.new(), lea.id, edition.id, READING, null, CREATED_AT, CREATED_AT)

    // When
    readings.insert(reading)

    // Then
    readings.findByReaderAndEdition(lea.id, edition.id) shouldBe reading
  }

  @Test
  fun `a reading inserted is found with the instant its state was set`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val edition = romanceDawn()
    val reading = Reading(ReadingId.new(), lea.id, edition.id, READING, null, CREATED_AT, STATE_SET_AT)

    // When
    readings.insert(reading)

    // Then
    readings.findByReaderAndEdition(lea.id, edition.id) shouldBe reading
  }

  @Test
  fun `a reading of stars alone is read back with no state`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val edition = romanceDawn()
    val reading = Reading(ReadingId.new(), lea.id, edition.id, null, Rating(2), CREATED_AT, CREATED_AT)

    // When
    readings.insert(reading)

    // Then
    readings.findByReaderAndEdition(lea.id, edition.id) shouldBe reading
  }

  @Test
  fun `another reader finds no reading of an edition Léa has a reading of`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val sam = readerOf("sam", "Sam")
    val edition = romanceDawn()
    readings.insert(Reading(ReadingId.new(), lea.id, edition.id, READING, null, CREATED_AT, CREATED_AT))

    // When
    val found = readings.findByReaderAndEdition(sam.id, edition.id)

    // Then
    found shouldBe null
  }

  @Test
  fun `a reading updated is found changed`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val edition = romanceDawn()
    val reading = Reading(ReadingId.new(), lea.id, edition.id, READING, null, CREATED_AT, CREATED_AT)
    readings.insert(reading)
    val finished = reading.copy(state = FINISHED, rating = Rating(5))

    // When
    readings.update(finished)

    // Then
    readings.findByReaderAndEdition(lea.id, edition.id) shouldBe finished
  }

  @Test
  fun `a reading updated with another state is found with the instant that state was set`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val edition = romanceDawn()
    val reading = Reading(ReadingId.new(), lea.id, edition.id, READING, null, CREATED_AT, CREATED_AT)
    readings.insert(reading)
    val finished = reading.copy(state = FINISHED, stateSetAt = STATE_SET_AT)

    // When
    readings.update(finished)

    // Then
    readings.findByReaderAndEdition(lea.id, edition.id) shouldBe finished
  }

  @Test
  fun `a reading deleted is found no more, another reader's reading of its edition stays`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val sam = readerOf("sam", "Sam")
    val edition = romanceDawn()
    val leas = Reading(ReadingId.new(), lea.id, edition.id, READING, null, CREATED_AT, CREATED_AT)
    val sams = Reading(ReadingId.new(), sam.id, edition.id, FINISHED, Rating(5), CREATED_AT, CREATED_AT)
    readings.insert(leas)
    readings.insert(sams)

    // When
    readings.delete(leas.id)

    // Then
    readings.findByReaderAndEdition(lea.id, edition.id) shouldBe null
    readings.findByReaderAndEdition(sam.id, edition.id) shouldBe sams
  }

  @Test
  fun `every reading of an edition is found by its id, a reading of another edition is not`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val sam = readerOf("sam", "Sam")
    val romanceDawn = romanceDawn()
    val asterix = asterixLeGaulois()
    val leas = Reading(ReadingId.new(), lea.id, romanceDawn.id, READING, null, CREATED_AT, CREATED_AT)
    val sams = Reading(ReadingId.new(), sam.id, romanceDawn.id, FINISHED, Rating(5), CREATED_AT, CREATED_AT)
    readings.insert(leas)
    readings.insert(sams)
    readings.insert(Reading(ReadingId.new(), lea.id, asterix.id, FINISHED, null, CREATED_AT, CREATED_AT))

    // When
    val found = readings.findByEditionId(romanceDawn.id)

    // Then
    found shouldContainExactlyInAnyOrder listOf(leas, sams)
  }

  @Test
  fun `the reader's readings of a state are found, not another reader's nor another state's`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val sam = readerOf("sam", "Sam")
    val romanceDawn = romanceDawn()
    val asterix = asterixLeGaulois()
    val leas = Reading(ReadingId.new(), lea.id, romanceDawn.id, READING, null, CREATED_AT, CREATED_AT)
    readings.insert(leas)
    readings.insert(Reading(ReadingId.new(), lea.id, asterix.id, TO_READ, null, CREATED_AT, CREATED_AT))
    readings.insert(Reading(ReadingId.new(), sam.id, romanceDawn.id, READING, null, CREATED_AT, CREATED_AT))

    // When
    val found = readings.findByReaderAndState(lea.id, READING)

    // Then
    found shouldBe listOf(leas)
  }

  @Test
  fun `a second reading of one reader and edition is refused`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val edition = romanceDawn()
    readings.insert(Reading(ReadingId.new(), lea.id, edition.id, READING, null, CREATED_AT, CREATED_AT))

    // When
    val second = Reading(ReadingId.new(), lea.id, edition.id, FINISHED, Rating(5), CREATED_AT, CREATED_AT)

    // Then
    shouldThrow<DataIntegrityViolationException> { readings.insert(second) }
  }

  @Test
  fun `a reading of an edition Libris does not hold is refused`() {
    // Given
    val lea = readerOf("lea", "Léa")

    // When
    val reading = Reading(ReadingId.new(), lea.id, EditionId.new(), READING, null, CREATED_AT, CREATED_AT)

    // Then
    shouldThrow<DataIntegrityViolationException> { readings.insert(reading) }
  }

  @Test
  fun `a reading of a reader Libris does not know is refused`() {
    // Given
    val edition = romanceDawn()

    // When
    val reading = Reading(ReadingId.new(), ReaderId.new(), edition.id, READING, null, CREATED_AT, CREATED_AT)

    // Then
    shouldThrow<DataIntegrityViolationException> { readings.insert(reading) }
  }

  private fun readerOf(username: String, displayName: String): Reader =
    readerNamed(username, displayName).also { readers.insert(it) }

  private fun romanceDawn(): Edition =
    editionOf("Romance dawn", ONE_PIECE)

  private fun asterixLeGaulois(): Edition =
    editionOf("Astérix le Gaulois", null)

  private fun editionOf(title: String, isbn: String?): Edition =
    Edition(
      id = EditionId.new(),
      isbn = isbn?.let { isbnOf(it) },
      kind = MANGA,
      title = title,
      subtitle = null,
      contributions = Contributions.of(emptyList()),
      seriesVolume = null,
      collection = null,
      publisher = null,
      publicationYear = null,
      language = null,
      pageCount = null,
      summary = null,
      coverName = null,
    ).also { editions.insert(it) }
}

private val CREATED_AT = Instant.parse("2026-11-29T09:30:00.123456Z")

private val STATE_SET_AT = Instant.parse("2026-11-30T18:45:12.654321Z")

private const val ONE_PIECE = "9782723488525"
