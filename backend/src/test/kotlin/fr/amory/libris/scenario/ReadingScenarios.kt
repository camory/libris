package fr.amory.libris.scenario

import fr.amory.libris.fixture.MutableClock
import fr.amory.libris.scenario.dsl.Author
import fr.amory.libris.scenario.dsl.HouseholdReading
import fr.amory.libris.scenario.dsl.KnownReader
import fr.amory.libris.scenario.dsl.Libris
import fr.amory.libris.scenario.dsl.NOT_FOUND
import fr.amory.libris.scenario.dsl.NewBook
import fr.amory.libris.scenario.dsl.Reading
import fr.amory.libris.scenario.dsl.Role.VIEWER
import fr.amory.libris.scenario.dsl.SeriesEntry
import fr.amory.libris.scenario.dsl.bookOf
import fr.amory.libris.scenario.dsl.catalogue
import fr.amory.libris.scenario.dsl.hasAdded
import fr.amory.libris.scenario.dsl.hasSet
import fr.amory.libris.scenario.dsl.householdReadingsOf
import fr.amory.libris.scenario.dsl.invalid
import fr.amory.libris.scenario.dsl.readingOf
import fr.amory.libris.scenario.dsl.readings
import fr.amory.libris.scenario.dsl.removes
import fr.amory.libris.scenario.dsl.sets
import fr.amory.libris.scenario.dsl.unknownBook
import io.kotest.matchers.collections.shouldBeEmpty
import io.kotest.matchers.collections.shouldContainExactlyInAnyOrder
import io.kotest.matchers.nulls.shouldBeNull
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Disabled
import org.junit.jupiter.api.Test
import org.junit.jupiter.params.ParameterizedTest
import org.junit.jupiter.params.provider.Arguments.argumentSet
import org.junit.jupiter.params.provider.FieldSource
import org.springframework.beans.factory.annotation.Autowired
import kotlin.time.Duration.Companion.minutes

@ScenarioTest
class ReadingScenarios @Autowired constructor(private val libris: Libris, private val clock: MutableClock) {
  private val lea = libris.reader("lea", "Léa")

  @Disabled("reading")
  @Test
  fun `S1 A reader sets their reading`() {
    // Given
    lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)
    val book = lea.bookOf(ONE_PIECE_1.isbn13)

    // When
    val chosen = lea.sets(Reading(state = "READING"), of = book)
    val starred = lea.sets(Reading(state = "READING", rating = 4), of = book)

    // Then
    chosen.value shouldBe Reading(state = "READING")
    starred.value shouldBe Reading(state = "READING", rating = 4)
    lea.readingOf(book) shouldBe Reading(state = "READING", rating = 4)
  }

  @Disabled("reading")
  @Test
  fun `S2 A reader clears their reading`() {
    // Given
    lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)
    val book = lea.bookOf(ONE_PIECE_1.isbn13)
    lea.hasSet(Reading(state = "READING", rating = 3), of = book)

    // When
    val withoutState = lea.sets(Reading(rating = 3), of = book)
    val withoutStars = lea.sets(Reading(), of = book)

    // Then
    withoutState.value shouldBe Reading(rating = 3)
    withoutStars.value.shouldBeNull()
    lea.readingOf(book).shouldBeNull()
  }

  @Disabled("reading")
  @ParameterizedTest(name = "S3 A reading Libris refuses, {argumentSetName}")
  @FieldSource("REFUSED")
  fun `S3 A reading Libris refuses`(reading: Reading, field: String) {
    // Given
    lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)
    val book = lea.bookOf(ONE_PIECE_1.isbn13)
    lea.hasSet(Reading(state = "READING", rating = 3), of = book)

    // When
    val answer = lea.sets(reading, of = book)

    // Then
    answer.refusal shouldBe invalid(field)
    lea.readingOf(book) shouldBe Reading(state = "READING", rating = 3)
  }

  @Disabled("reading")
  @Test
  fun `S4 An ouvrage outside the reader's catalogue, an edition Libris does not know`() {
    // Given
    val book = libris.unknownBook()

    // When
    val answer = lea.sets(Reading(state = "TO_READ", rating = 4), of = book)

    // Then
    answer.refusal shouldBe NOT_FOUND
    lea.readings("TO_READ").shouldBeEmpty()
  }

  @Disabled("reading")
  @Test
  fun `S4 An ouvrage outside the reader's catalogue, copies on bookshelves the reader does not belong to`() {
    // Given
    val sam = libris.reader("sam", "Sam")
    sam.hasAdded(ONE_PIECE_1, to = sam.defaultBookshelf)
    val book = sam.bookOf(ONE_PIECE_1.isbn13)

    // When
    val answer = lea.sets(Reading(state = "TO_READ", rating = 4), of = book)

    // Then
    answer.refusal shouldBe NOT_FOUND
    sam.hasAdded(lea, VIEWER, to = sam.defaultBookshelf)
    lea.readingOf(book).shouldBeNull()
  }

  @Disabled("reading")
  @Test
  fun `S5 The household's readings`() {
    // Given
    val tom = libris.reader("tom", "Tom")
    val zoe = libris.reader("zoe", "Zoé")
    lea.hasAdded(tom, VIEWER, to = lea.defaultBookshelf)
    lea.hasAdded(zoe, VIEWER, to = lea.defaultBookshelf)
    lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)
    val book = lea.bookOf(ONE_PIECE_1.isbn13)
    lea.hasSet(Reading(state = "FINISHED", rating = 5), of = book)
    tom.hasSet(Reading(state = "READING"), of = book)
    zoe.hasSet(Reading(rating = 2), of = book)

    // When
    val mine = lea.readingOf(book)
    val households = lea.householdReadingsOf(book)

    // Then
    mine shouldBe Reading(state = "FINISHED", rating = 5)
    households shouldContainExactlyInAnyOrder listOf(
      HouseholdReading(KnownReader(tom.id, "Tom"), state = "READING"),
      HouseholdReading(KnownReader(zoe.id, "Zoé"), rating = 2),
    )
  }

  @Disabled("reading")
  @Test
  fun `S6 A reading kept out of the catalogue`() {
    // Given
    val copy = lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)
    val book = lea.bookOf(ONE_PIECE_1.isbn13)
    lea.hasSet(Reading(state = "READING", rating = 4), of = book)

    // When
    lea.removes(copy)

    // Then
    lea.readings("READING").shouldBeEmpty()
    lea.catalogue().books.shouldBeEmpty()

    // When
    lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)

    // Then
    lea.readingOf(book) shouldBe Reading(state = "READING", rating = 4)
    lea.readings("READING") shouldBe listOf(lea.bookOf(ONE_PIECE_1.isbn13))
  }

  @Disabled("reading")
  @Test
  fun `S7 The reader's current readings`() {
    // Given
    lea.hasAdded(ONE_PIECE_1, ONE_PIECE_2, ONE_PIECE_3, ONE_PIECE_4, ASTERIX_LE_GAULOIS, to = lea.defaultBookshelf)
    val romanceDawn = lea.bookOf(ONE_PIECE_1.isbn13)
    val baggy = lea.bookOf(ONE_PIECE_2.isbn13)
    val piege = lea.bookOf(ONE_PIECE_3.isbn13)
    val clairDeLune = lea.bookOf(ONE_PIECE_4.isbn13)
    val asterix = lea.bookOf(ASTERIX_LE_GAULOIS.isbn13)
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
    val ASTERIX_LE_GAULOIS = NewBook(
      isbn13 = "9782012101333",
      kind = "BD",
      title = "Astérix le Gaulois",
      authors = listOf(Author("René Goscinny", "WRITER"), Author("Albert Uderzo", "ARTIST")),
      series = SeriesEntry("Astérix", 1),
      publisher = "Hachette",
    )

    fun onePiece(isbn: String, title: String, volume: Int) =
      NewBook(
        isbn13 = isbn,
        kind = "MANGA",
        title = title,
        authors = listOf(Author("Eiichirō Oda", "WRITER")),
        series = SeriesEntry("One piece", volume),
        publisher = "Glénat",
      )
  }
}
