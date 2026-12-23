package fr.amory.libris.scenario

import fr.amory.libris.fixture.MutableClock
import fr.amory.libris.scenario.dsl.Author
import fr.amory.libris.scenario.dsl.HouseholdReading
import fr.amory.libris.scenario.dsl.KnownReader
import fr.amory.libris.scenario.dsl.Libris
import fr.amory.libris.scenario.dsl.NOT_FOUND
import fr.amory.libris.scenario.dsl.NewEdition
import fr.amory.libris.scenario.dsl.Reading
import fr.amory.libris.scenario.dsl.Role.VIEWER
import fr.amory.libris.scenario.dsl.SeriesEntry
import fr.amory.libris.scenario.dsl.catalogue
import fr.amory.libris.scenario.dsl.editionOf
import fr.amory.libris.scenario.dsl.hasAdded
import fr.amory.libris.scenario.dsl.hasSet
import fr.amory.libris.scenario.dsl.householdReadingsOf
import fr.amory.libris.scenario.dsl.invalid
import fr.amory.libris.scenario.dsl.readingOf
import fr.amory.libris.scenario.dsl.readings
import fr.amory.libris.scenario.dsl.removes
import fr.amory.libris.scenario.dsl.sets
import fr.amory.libris.scenario.dsl.unknownEdition
import io.kotest.matchers.collections.shouldBeEmpty
import io.kotest.matchers.collections.shouldContainExactlyInAnyOrder
import io.kotest.matchers.nulls.shouldBeNull
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import org.junit.jupiter.params.ParameterizedTest
import org.junit.jupiter.params.provider.Arguments.argumentSet
import org.junit.jupiter.params.provider.FieldSource
import org.springframework.beans.factory.annotation.Autowired
import kotlin.time.Duration.Companion.minutes

@ScenarioTest
class ReadingScenarios @Autowired constructor(private val libris: Libris, private val clock: MutableClock) {
  private val lea = libris.reader("lea", "Léa")

  @Test
  fun `S1 A reader sets their reading`() {
    // Given
    lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)
    val edition = lea.editionOf(ONE_PIECE_1.isbn13)

    // When
    val chosen = lea.sets(Reading(state = "READING"), of = edition)
    val starred = lea.sets(Reading(state = "READING", rating = 4), of = edition)

    // Then
    chosen.value shouldBe Reading(state = "READING")
    starred.value shouldBe Reading(state = "READING", rating = 4)
    lea.readingOf(edition) shouldBe Reading(state = "READING", rating = 4)
  }

  @Test
  fun `S2 A reader clears their reading`() {
    // Given
    lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)
    val edition = lea.editionOf(ONE_PIECE_1.isbn13)
    lea.hasSet(Reading(state = "READING", rating = 3), of = edition)

    // When
    val withoutState = lea.sets(Reading(rating = 3), of = edition)
    val withoutStars = lea.sets(Reading(), of = edition)

    // Then
    withoutState.value shouldBe Reading(rating = 3)
    withoutStars.value.shouldBeNull()
    lea.readingOf(edition).shouldBeNull()
  }

  @ParameterizedTest(name = "S3 A reading Libris refuses, {argumentSetName}")
  @FieldSource("REFUSED")
  fun `S3 A reading Libris refuses`(reading: Reading, field: String) {
    // Given
    lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)
    val edition = lea.editionOf(ONE_PIECE_1.isbn13)
    lea.hasSet(Reading(state = "READING", rating = 3), of = edition)

    // When
    val answer = lea.sets(reading, of = edition)

    // Then
    answer.refusal shouldBe invalid(field)
    lea.readingOf(edition) shouldBe Reading(state = "READING", rating = 3)
  }

  @Test
  fun `S4 An ouvrage outside the reader's catalogue, an edition Libris does not know`() {
    // Given
    val edition = libris.unknownEdition()

    // When
    val answer = lea.sets(Reading(state = "TO_READ", rating = 4), of = edition)

    // Then
    answer.refusal shouldBe NOT_FOUND
    lea.readings("TO_READ").shouldBeEmpty()
  }

  @Test
  fun `S4 An ouvrage outside the reader's catalogue, copies on bookshelves the reader does not belong to`() {
    // Given
    val sam = libris.reader("sam", "Sam")
    sam.hasAdded(ONE_PIECE_1, to = sam.defaultBookshelf)
    val edition = sam.editionOf(ONE_PIECE_1.isbn13)

    // When
    val answer = lea.sets(Reading(state = "TO_READ", rating = 4), of = edition)

    // Then
    answer.refusal shouldBe NOT_FOUND
    sam.hasAdded(lea, VIEWER, to = sam.defaultBookshelf)
    lea.readingOf(edition).shouldBeNull()
  }

  @Test
  fun `S5 The household's readings`() {
    // Given
    val tom = libris.reader("tom", "Tom")
    val zoe = libris.reader("zoe", "Zoé")
    lea.hasAdded(tom, VIEWER, to = lea.defaultBookshelf)
    lea.hasAdded(zoe, VIEWER, to = lea.defaultBookshelf)
    lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)
    val edition = lea.editionOf(ONE_PIECE_1.isbn13)
    lea.hasSet(Reading(state = "FINISHED", rating = 5), of = edition)
    tom.hasSet(Reading(state = "READING"), of = edition)
    zoe.hasSet(Reading(rating = 2), of = edition)

    // When
    val mine = lea.readingOf(edition)
    val households = lea.householdReadingsOf(edition)

    // Then
    mine shouldBe Reading(state = "FINISHED", rating = 5)
    households shouldContainExactlyInAnyOrder listOf(
      HouseholdReading(KnownReader(tom.id, "Tom"), state = "READING"),
      HouseholdReading(KnownReader(zoe.id, "Zoé"), rating = 2),
    )
  }

  @Test
  fun `S6 A reading kept out of the catalogue`() {
    // Given
    val copy = lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)
    val edition = lea.editionOf(ONE_PIECE_1.isbn13)
    lea.hasSet(Reading(state = "READING", rating = 4), of = edition)

    // When
    lea.removes(copy)

    // Then
    lea.readings("READING").shouldBeEmpty()
    lea.catalogue().books.shouldBeEmpty()

    // When
    lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)

    // Then
    lea.readingOf(edition) shouldBe Reading(state = "READING", rating = 4)
    lea.readings("READING") shouldBe listOf(lea.editionOf(ONE_PIECE_1.isbn13))
  }

  @Test
  fun `S7 The reader's current readings`() {
    // Given
    lea.hasAdded(ONE_PIECE_1, ONE_PIECE_2, ONE_PIECE_3, ONE_PIECE_4, ASTERIX_LE_GAULOIS, to = lea.defaultBookshelf)
    val romanceDawn = lea.editionOf(ONE_PIECE_1.isbn13)
    val baggy = lea.editionOf(ONE_PIECE_2.isbn13)
    val piege = lea.editionOf(ONE_PIECE_3.isbn13)
    val clairDeLune = lea.editionOf(ONE_PIECE_4.isbn13)
    val asterix = lea.editionOf(ASTERIX_LE_GAULOIS.isbn13)
    lea.hasSet(Reading(state = "READING"), of = baggy)
    clock.advance(1.minutes)
    lea.hasSet(Reading(state = "READING"), of = romanceDawn)
    clock.advance(1.minutes)
    lea.hasSet(Reading(state = "TO_READ"), of = piege)
    clock.advance(1.minutes)
    lea.hasSet(Reading(state = "READING"), of = clairDeLune)
    clock.advance(1.minutes)
    lea.hasSet(Reading(state = "FINISHED"), of = asterix)
    clock.advance(1.minutes)
    lea.hasSet(Reading(state = "READING", rating = 4), of = baggy)

    // When
    val reading = lea.readings("READING")
    val toRead = lea.readings("TO_READ")

    // Then
    reading shouldBe listOf(clairDeLune, romanceDawn, baggy)
    toRead shouldBe listOf(piege)
  }

  private companion object {
    @JvmField
    val REFUSED = listOf(
      argumentSet("a rating outside 1 to 5", Reading(state = "READING", rating = 6), "rating"),
      argumentSet("a state Libris does not know", Reading(state = "DEVOURED", rating = 3), "state"),
    )

    val ONE_PIECE_1 = onePiece("9782723488525", "Romance dawn", 1)
    val ONE_PIECE_2 = onePiece("9782723489898", "Aux prises avec Baggy et ses hommes", 2)
    val ONE_PIECE_3 = onePiece("9782723489904", "Piège", 3)
    val ONE_PIECE_4 = onePiece("9782723490221", "L'attaque au clair de lune", 4)
    val ASTERIX_LE_GAULOIS = NewEdition(
      isbn13 = "9782012101333",
      kind = "BD",
      title = "Astérix le Gaulois",
      authors = listOf(Author("René Goscinny", "WRITER"), Author("Albert Uderzo", "ARTIST")),
      series = SeriesEntry("Astérix", 1),
      publisher = "Hachette",
    )

    fun onePiece(isbn: String, title: String, volume: Int) =
      NewEdition(
        isbn13 = isbn,
        kind = "MANGA",
        title = title,
        authors = listOf(Author("Eiichirō Oda", "WRITER")),
        series = SeriesEntry("One piece", volume),
        publisher = "Glénat",
      )
  }
}
