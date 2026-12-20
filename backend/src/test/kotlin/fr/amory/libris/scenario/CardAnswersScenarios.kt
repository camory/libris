package fr.amory.libris.scenario

import fr.amory.libris.scenario.dsl.Author
import fr.amory.libris.scenario.dsl.Copy
import fr.amory.libris.scenario.dsl.HouseholdReading
import fr.amory.libris.scenario.dsl.KnownReader
import fr.amory.libris.scenario.dsl.Libris
import fr.amory.libris.scenario.dsl.NewBook
import fr.amory.libris.scenario.dsl.Reading
import fr.amory.libris.scenario.dsl.Role.VIEWER
import fr.amory.libris.scenario.dsl.SeriesEntry
import fr.amory.libris.scenario.dsl.Tag
import fr.amory.libris.scenario.dsl.WholeCard
import fr.amory.libris.scenario.dsl.addsFromCard
import fr.amory.libris.scenario.dsl.asksWhole
import fr.amory.libris.scenario.dsl.bookOf
import fr.amory.libris.scenario.dsl.hasAdded
import fr.amory.libris.scenario.dsl.hasSet
import fr.amory.libris.scenario.dsl.hasSetTags
import fr.amory.libris.scenario.dsl.opens
import fr.amory.libris.scenario.dsl.removes
import io.kotest.matchers.collections.shouldBeEmpty
import io.kotest.matchers.nulls.shouldBeNull
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Disabled
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired

@ScenarioTest
class CardAnswersScenarios @Autowired constructor(libris: Libris) {
  private val lea = libris.reader("lea", "Léa")
  private val tom = libris.reader("tom", "Tom")

  @Test
  @Disabled("card-answers")
  fun `S1 The lookup of a held edition answers its readings and its tags`() {
    // Given
    lea.hasAdded(tom, VIEWER, to = lea.defaultBookshelf)
    lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)
    val book = lea.bookOf(ONE_PIECE_1.isbn13)
    lea.hasSet(Reading(state = "READING", rating = 4), of = book)
    tom.hasSet(Reading(state = "FINISHED"), of = book)
    tom.hasSetTags("pirates", on = book)

    // When
    val card = lea.asksWhole(ONE_PIECE_1.isbn13).value

    // Then
    card.myReading shouldBe Reading(state = "READING", rating = 4)
    card.readings shouldBe listOf(HouseholdReading(KnownReader(tom.id, "Tom"), state = "FINISHED"))
    card.tags shouldBe listOf(Tag("pirates", mine = false))
  }

  @Test
  @Disabled("card-answers")
  fun `S2 The lookup of an edition held elsewhere answers no reading and no tag`() {
    // Given
    tom.hasAdded(ONE_PIECE_1, to = tom.defaultBookshelf)
    val book = tom.bookOf(ONE_PIECE_1.isbn13)
    tom.hasSet(Reading(state = "FINISHED", rating = 5), of = book)
    tom.hasSetTags("pirates", on = book)

    // When
    val card = lea.asksWhole(ONE_PIECE_1.isbn13).value

    // Then
    card shouldBe WholeCard(copies = emptyList(), myReading = null, readings = emptyList(), tags = emptyList())
  }

  @Test
  @Disabled("card-answers")
  fun `S3 The add answers the edition it stored`() {
    // When
    val added = lea.addsFromCard(ONE_PIECE_1, to = lea.defaultBookshelf).value

    // Then
    val book = lea.bookOf(ONE_PIECE_1.isbn13)
    added.bookshelf shouldBe lea.defaultBookshelf
    added.bookId shouldBe book.id
    added.myReading.shouldBeNull()
    added.readings.shouldBeEmpty()
    added.tags.shouldBeEmpty()
    lea.opens(book).value.copies shouldBe listOf(Copy(added.id, added.bookshelf))
  }

  @Test
  @Disabled("card-answers")
  fun `S4 The add of a held edition answers its readings and its tags`() {
    // Given
    tom.hasAdded(ONE_PIECE_1, to = tom.defaultBookshelf)
    val book = tom.bookOf(ONE_PIECE_1.isbn13)
    tom.hasSet(Reading(state = "FINISHED", rating = 5), of = book)
    tom.hasSetTags("pirates", on = book)
    val removed = lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)
    lea.hasSet(Reading(state = "READING", rating = 4), of = book)
    lea.removes(removed)

    // When
    val added = lea.addsFromCard(ONE_PIECE_1, to = lea.defaultBookshelf).value

    // Then
    added.bookshelf shouldBe lea.defaultBookshelf
    added.bookId shouldBe book.id
    added.myReading shouldBe Reading(state = "READING", rating = 4)
    added.readings shouldBe listOf(HouseholdReading(KnownReader(tom.id, "Tom"), state = "FINISHED", rating = 5))
    added.tags shouldBe listOf(Tag("pirates", mine = false))
  }

  private companion object {
    val ONE_PIECE_1 = NewBook(
      isbn13 = "9782723488525",
      kind = "MANGA",
      title = "Romance dawn",
      authors = listOf(Author("Eiichirō Oda", "WRITER")),
      series = SeriesEntry("One piece", 1),
      publisher = "Glénat",
    )
  }
}
