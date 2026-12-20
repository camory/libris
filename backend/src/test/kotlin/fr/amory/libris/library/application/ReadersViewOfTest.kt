package fr.amory.libris.library.application

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.application.catalogue.HouseholdReading
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.reading.Rating
import fr.amory.libris.library.domain.reading.Reading
import fr.amory.libris.library.domain.reading.ReadingId
import fr.amory.libris.library.domain.reading.ReadingState.FINISHED
import fr.amory.libris.library.domain.reading.ReadingState.READING
import fr.amory.libris.library.fixture.ReaderTagsInMemory
import fr.amory.libris.library.fixture.ReadersInMemory
import fr.amory.libris.library.fixture.ReadingsInMemory
import fr.amory.libris.library.fixture.readerNamed
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import java.time.Instant

class ReadersViewOfTest {
  private val readings = ReadingsInMemory()
  private val readers = ReadersInMemory()
  private val readerTagsRepository = ReaderTagsInMemory()
  private val readersViewOf = ReadersViewOf(readings, readers, readerTagsRepository)

  @Test
  fun `the reader's reading of the edition is theirs in the view`() {
    // Given
    val lea = ReaderId.new()
    val onePiece = EditionId.new()
    val reading = Reading(ReadingId.new(), lea, onePiece, READING, Rating(4), NOW, NOW)
    readings.insert(reading)

    // When
    val view = readersViewOf(lea, onePiece)

    // Then
    view shouldBe ReadersView(reading, emptyList(), emptyList())
  }

  @Test
  fun `another reader's reading of the edition is the household's in the view`() {
    // Given
    val lea = ReaderId.new()
    val tom = readerNamed("tom", "Tom").also { readers.insert(it) }
    val onePiece = EditionId.new()
    readings.insert(Reading(ReadingId.new(), tom.id, onePiece, FINISHED, null, NOW, NOW))

    // When
    val view = readersViewOf(lea, onePiece)

    // Then
    view shouldBe ReadersView(null, listOf(HouseholdReading(tom.id, "Tom", FINISHED, null)), emptyList())
  }
}

private val NOW = Instant.parse("2026-12-20T10:00:00Z")
