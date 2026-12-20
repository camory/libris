package fr.amory.libris.library.application

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.application.catalogue.HouseholdReading
import fr.amory.libris.library.application.tag.HouseholdTag
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.reading.Rating
import fr.amory.libris.library.domain.reading.Reading
import fr.amory.libris.library.domain.reading.ReadingId
import fr.amory.libris.library.domain.reading.ReadingState.FINISHED
import fr.amory.libris.library.domain.reading.ReadingState.READING
import fr.amory.libris.library.domain.tag.ReaderTags
import fr.amory.libris.library.domain.tag.ReaderTagsId
import fr.amory.libris.library.domain.tag.TagName
import fr.amory.libris.library.domain.tag.TagNames
import fr.amory.libris.library.fixture.ReaderTagsInMemory
import fr.amory.libris.library.fixture.ReadersInMemory
import fr.amory.libris.library.fixture.ReadingsInMemory
import fr.amory.libris.library.fixture.readerNamed
import io.kotest.matchers.nulls.shouldNotBeNull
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

  @Test
  fun `the reader's own reading is not among the household's`() {
    // Given
    val lea = readerNamed("lea", "Léa").also { readers.insert(it) }
    val tom = readerNamed("tom", "Tom").also { readers.insert(it) }
    val onePiece = EditionId.new()
    val leasReading = Reading(ReadingId.new(), lea.id, onePiece, FINISHED, null, NOW, NOW)
    readings.insert(leasReading)
    readings.insert(Reading(ReadingId.new(), tom.id, onePiece, READING, null, NOW, NOW))

    // When
    val view = readersViewOf(lea.id, onePiece)

    // Then
    view shouldBe ReadersView(leasReading, listOf(HouseholdReading(tom.id, "Tom", READING, null)), emptyList())
  }

  @Test
  fun `the tags of the edition are in the view, the reader's own marked theirs`() {
    // Given
    val lea = ReaderId.new()
    val tom = ReaderId.new()
    val onePiece = EditionId.new()
    readerTagsRepository.insert(ReaderTags(ReaderTagsId.new(), lea, onePiece, namesOf("pirates"), NOW))
    readerTagsRepository.insert(ReaderTags(ReaderTagsId.new(), tom, onePiece, namesOf("aventure"), NOW))

    // When
    val view = readersViewOf(lea, onePiece)

    // Then
    view shouldBe ReadersView(
      null,
      emptyList(),
      listOf(HouseholdTag(TagName("pirates"), mine = true), HouseholdTag(TagName("aventure"), mine = false)),
    )
  }

  @Test
  fun `a name the reader and another reader put is in the view once, theirs`() {
    // Given
    val lea = ReaderId.new()
    val tom = ReaderId.new()
    val onePiece = EditionId.new()
    readerTagsRepository.insert(ReaderTags(ReaderTagsId.new(), tom, onePiece, namesOf("manga"), NOW))
    readerTagsRepository.insert(ReaderTags(ReaderTagsId.new(), lea, onePiece, namesOf("manga"), NOW))

    // When
    val view = readersViewOf(lea, onePiece)

    // Then
    view shouldBe ReadersView(null, emptyList(), listOf(HouseholdTag(TagName("manga"), mine = true)))
  }

  private fun namesOf(name: String): TagNames =
    TagNames.of(listOf(TagName(name))).shouldNotBeNull()
}

private val NOW = Instant.parse("2026-12-20T10:00:00Z")
