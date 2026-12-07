package fr.amory.libris.scenario

import fr.amory.libris.scenario.dsl.Author
import fr.amory.libris.scenario.dsl.Libris
import fr.amory.libris.scenario.dsl.NOT_FOUND
import fr.amory.libris.scenario.dsl.NewBook
import fr.amory.libris.scenario.dsl.Role.VIEWER
import fr.amory.libris.scenario.dsl.SeriesEntry
import fr.amory.libris.scenario.dsl.Tag
import fr.amory.libris.scenario.dsl.bookOf
import fr.amory.libris.scenario.dsl.catalogue
import fr.amory.libris.scenario.dsl.catalogueOf
import fr.amory.libris.scenario.dsl.catalogueRowsOf
import fr.amory.libris.scenario.dsl.hasAdded
import fr.amory.libris.scenario.dsl.hasSetTags
import fr.amory.libris.scenario.dsl.invalid
import fr.amory.libris.scenario.dsl.removes
import fr.amory.libris.scenario.dsl.searches
import fr.amory.libris.scenario.dsl.setsTags
import fr.amory.libris.scenario.dsl.tagNames
import fr.amory.libris.scenario.dsl.tagsOf
import fr.amory.libris.scenario.dsl.unknownBook
import io.kotest.matchers.collections.shouldBeEmpty
import io.kotest.matchers.collections.shouldContainExactlyInAnyOrder
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Disabled
import org.junit.jupiter.api.Test
import org.junit.jupiter.params.ParameterizedTest
import org.junit.jupiter.params.provider.Arguments.argumentSet
import org.junit.jupiter.params.provider.FieldSource
import org.springframework.beans.factory.annotation.Autowired

@ScenarioTest
class TagsScenarios @Autowired constructor(private val libris: Libris) {
  private val lea = libris.reader("lea", "Léa")

  @Test
  @Disabled("tags")
  fun `S1 A reader puts a tag on an ouvrage`() {
    // Given
    lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)
    val book = lea.bookOf(ONE_PIECE_1.isbn13)

    // When
    val answer = lea.setsTags("manga", on = book)

    // Then
    answer.value shouldBe listOf(Tag("manga", mine = true))
    lea.tagsOf(book) shouldBe listOf(Tag("manga", mine = true))
  }

  @Test
  @Disabled("tags")
  fun `S2 A reader removes their tag, the tag gone`() {
    // Given
    lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)
    val book = lea.bookOf(ONE_PIECE_1.isbn13)
    lea.hasSetTags("manga", on = book)

    // When
    val answer = lea.setsTags(on = book)

    // Then
    answer.value.shouldBeEmpty()
    lea.tagsOf(book).shouldBeEmpty()
  }

  @Test
  @Disabled("tags")
  fun `S2 A reader removes their tag, the name another reader put staying`() {
    // Given
    val tom = libris.reader("tom", "Tom")
    lea.hasAdded(tom, VIEWER, to = lea.defaultBookshelf)
    lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)
    val book = lea.bookOf(ONE_PIECE_1.isbn13)
    lea.hasSetTags("manga", on = book)
    tom.hasSetTags("manga", on = book)

    // When
    val answer = lea.setsTags(on = book)

    // Then
    answer.value shouldBe listOf(Tag("manga", mine = false))
    lea.tagsOf(book) shouldBe listOf(Tag("manga", mine = false))
  }

  @Test
  @Disabled("tags")
  fun `S3 The household's tags`() {
    // Given
    val tom = libris.reader("tom", "Tom")
    lea.hasAdded(tom, VIEWER, to = lea.defaultBookshelf)
    lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)
    val book = lea.bookOf(ONE_PIECE_1.isbn13)
    lea.hasSetTags("manga", on = book)
    tom.hasSetTags("manga", "pirates", on = book)

    // When
    val tags = lea.tagsOf(book)

    // Then
    tags shouldContainExactlyInAnyOrder listOf(Tag("manga", mine = true), Tag("pirates", mine = false))
  }

  @Test
  @Disabled("tags")
  fun `S4 A tag lands on the name the house has, a name put under the spelling the house has`() {
    // Given
    val tom = libris.reader("tom", "Tom")
    lea.hasAdded(tom, VIEWER, to = lea.defaultBookshelf)
    lea.hasAdded(ONE_PIECE_1, ONE_PIECE_2, to = lea.defaultBookshelf)
    tom.hasSetTags("shōnen", on = lea.bookOf(ONE_PIECE_1.isbn13))
    val baggy = lea.bookOf(ONE_PIECE_2.isbn13)

    // When
    val answer = lea.setsTags("Shonen", on = baggy)

    // Then
    answer.value shouldBe listOf(Tag("shōnen", mine = true))
    lea.tagsOf(baggy) shouldBe listOf(Tag("shōnen", mine = true))
  }

  @Test
  @Disabled("tags")
  fun `S4 A tag lands on the name the house has, a list carrying a name under two spellings`() {
    // Given
    lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)
    val book = lea.bookOf(ONE_PIECE_1.isbn13)

    // When
    val answer = lea.setsTags("Shōnen", "shonen", on = book)

    // Then
    answer.value shouldBe listOf(Tag("Shōnen", mine = true))
    lea.tagsOf(book) shouldBe listOf(Tag("Shōnen", mine = true))
  }

  @Test
  @Disabled("tags")
  fun `S5 A name nobody uses is forgotten`() {
    // Given
    lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)
    val book = lea.bookOf(ONE_PIECE_1.isbn13)
    lea.hasSetTags("manga", on = book)

    // When
    lea.setsTags(on = book)

    // Then
    lea.tagNames().shouldBeEmpty()

    // When
    val respelled = lea.setsTags("Manga", on = book)

    // Then
    respelled.value shouldBe listOf(Tag("Manga", mine = true))
  }

  @Test
  @Disabled("tags")
  fun `S6 The names suggested`() {
    // Given
    val tom = libris.reader("tom", "Tom")
    val sam = libris.reader("sam", "Sam")
    lea.hasAdded(tom, VIEWER, to = lea.defaultBookshelf)
    val (_, leaving) = lea.hasAdded(ONE_PIECE_1, ONE_PIECE_2, to = lea.defaultBookshelf)
    val romanceDawn = lea.bookOf(ONE_PIECE_1.isbn13)
    lea.hasSetTags("manga", on = romanceDawn)
    tom.hasSetTags("pirates", on = romanceDawn)
    lea.hasSetTags("à prêter", on = lea.bookOf(ONE_PIECE_2.isbn13))
    lea.removes(leaving)
    sam.hasAdded(LA_SERPE_D_OR, to = sam.defaultBookshelf)
    sam.hasSetTags("gaulois", on = sam.bookOf(LA_SERPE_D_OR.isbn13))

    // When
    val names = lea.tagNames()

    // Then
    names shouldContainExactlyInAnyOrder listOf("manga", "pirates", "à prêter")
  }

  @ParameterizedTest(name = "S7 A tag Libris refuses, {argumentSetName}")
  @FieldSource("REFUSED")
  @Disabled("tags")
  fun `S7 A tag Libris refuses`(names: List<String>) {
    // Given
    lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)
    val book = lea.bookOf(ONE_PIECE_1.isbn13)
    lea.hasSetTags("manga", on = book)

    // When
    val answer = lea.setsTags(*names.toTypedArray(), on = book)

    // Then
    answer.refusal shouldBe invalid("tags")
    lea.tagsOf(book) shouldBe listOf(Tag("manga", mine = true))
  }

  @Test
  @Disabled("tags")
  fun `S8 An ouvrage outside the reader's catalogue, an edition Libris does not know`() {
    // Given
    val book = libris.unknownBook()

    // When
    val answer = lea.setsTags("manga", on = book)

    // Then
    answer.refusal shouldBe NOT_FOUND
    lea.tagNames().shouldBeEmpty()
  }

  @Test
  @Disabled("tags")
  fun `S8 An ouvrage outside the reader's catalogue, copies on bookshelves the reader does not belong to`() {
    // Given
    val sam = libris.reader("sam", "Sam")
    sam.hasAdded(ONE_PIECE_1, to = sam.defaultBookshelf)
    val book = sam.bookOf(ONE_PIECE_1.isbn13)

    // When
    val answer = lea.setsTags("manga", on = book)

    // Then
    answer.refusal shouldBe NOT_FOUND
    sam.hasAdded(lea, VIEWER, to = sam.defaultBookshelf)
    lea.tagsOf(book).shouldBeEmpty()
  }

  @Test
  @Disabled("tags")
  fun `S9 A tag kept out of the catalogue`() {
    // Given
    val copy = lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)
    val book = lea.bookOf(ONE_PIECE_1.isbn13)
    lea.hasSetTags("manga", on = book)

    // When
    lea.removes(copy)

    // Then
    lea.catalogueOf(tag = "manga").books.shouldBeEmpty()

    // When
    lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)

    // Then
    lea.tagsOf(book) shouldBe listOf(Tag("manga", mine = true))
  }

  @Test
  @Disabled("tags")
  fun `S10 The catalogue narrowed to a tag, anyone's tag in the reader's catalogue`() {
    // Given
    val tom = libris.reader("tom", "Tom")
    val sam = libris.reader("sam", "Sam")
    lea.hasAdded(tom, VIEWER, to = lea.defaultBookshelf)
    lea.hasAdded(ONE_PIECE_1, ONE_PIECE_2, LA_SERPE_D_OR, to = lea.defaultBookshelf)
    lea.hasSetTags("manga", on = lea.bookOf(ONE_PIECE_1.isbn13))
    tom.hasSetTags("manga", on = lea.bookOf(ONE_PIECE_2.isbn13))
    sam.hasAdded(ONE_PIECE_3, to = sam.defaultBookshelf)
    sam.hasSetTags("manga", on = sam.bookOf(ONE_PIECE_3.isbn13))

    // When
    val page = lea.catalogueOf(tag = "manga")

    // Then
    page.books shouldBe lea.catalogueRowsOf(listOf("Romance dawn", "Aux prises avec Baggy et ses hommes"))
    page.next shouldBe null
  }

  @Test
  @Disabled("tags")
  fun `S10 The catalogue narrowed to a tag, fifty-one ouvrages in two pages`() {
    // Given
    (1..51).forEach { lea.hasAdded(roman(it), to = lea.defaultBookshelf) }
    val fifty = lea.catalogue()
    val last = lea.catalogue(after = fifty.next)
    (fifty.books + last.books).forEach { lea.hasSetTags("roman", on = it) }

    // When
    val firstPage = lea.catalogueOf(tag = "roman")

    // Then
    firstPage.books.size shouldBe 50
    firstPage.books.first().title shouldBe "Roman 01"
    firstPage.books.last().title shouldBe "Roman 50"
    val secondPage = lea.catalogueOf(tag = "roman", after = firstPage.next.shouldNotBeNull())
    secondPage.books.map { it.title } shouldBe listOf("Roman 51")
    secondPage.next shouldBe null
  }

  @Test
  @Disabled("tags")
  fun `S10 The catalogue narrowed to a tag, a tag nobody put`() {
    // Given
    lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)
    lea.hasSetTags("manga", on = lea.bookOf(ONE_PIECE_1.isbn13))

    // When
    val page = lea.catalogueOf(tag = "pirates")

    // Then
    page.books.shouldBeEmpty()
    page.next shouldBe null
  }

  @Test
  @Disabled("tags")
  fun `S10 The catalogue narrowed to a tag, a tag and words at once`() {
    // Given
    lea.hasAdded(ONE_PIECE_1, ONE_PIECE_2, LA_SERPE_D_OR, to = lea.defaultBookshelf)
    lea.hasSetTags("à prêter", on = lea.bookOf(ONE_PIECE_2.isbn13))
    lea.hasSetTags("à prêter", on = lea.bookOf(LA_SERPE_D_OR.isbn13))

    // When
    val answer = lea.searches("one piece", among = "à prêter")

    // Then
    answer.books shouldBe lea.catalogueRowsOf(listOf("Aux prises avec Baggy et ses hommes"))
    answer.near shouldBe false
  }

  @ParameterizedTest(name = "S11 The search finds a tag's name, {argumentSetName}")
  @FieldSource("TAG_WORDS")
  @Disabled("tags")
  fun `S11 The search finds a tag's name`(words: String, near: Boolean) {
    // Given
    val tom = libris.reader("tom", "Tom")
    lea.hasAdded(tom, VIEWER, to = lea.defaultBookshelf)
    lea.hasAdded(EMILE, ONE_PIECE_1, to = lea.defaultBookshelf)
    tom.hasSetTags("policier", on = lea.bookOf(EMILE.isbn13))

    // When
    val answer = lea.searches(words)

    // Then
    answer.books shouldBe lea.catalogueRowsOf(listOf("Émile et les détectives"))
    answer.near shouldBe near
  }

  @Test
  @Disabled("tags")
  fun `S11 The search finds a tag's name, the tag removed`() {
    // Given
    lea.hasAdded(EMILE, ONE_PIECE_1, to = lea.defaultBookshelf)
    val emile = lea.bookOf(EMILE.isbn13)
    lea.hasSetTags("policier", on = emile)

    // When
    lea.setsTags(on = emile)

    // Then
    lea.searches("poli").books.shouldBeEmpty()
  }

  private companion object {
    @JvmField
    val REFUSED = listOf(
      argumentSet("a blank name", listOf(" ")),
      argumentSet("a name over 30 characters", listOf("a".repeat(31))),
      argumentSet("a name with a space first or last", listOf(" manga")),
      argumentSet("an eleventh tag", (1..11).map { "tag $it" }),
    )

    @JvmField
    val TAG_WORDS = listOf(
      argumentSet("a word beginning the name", "poli", false),
      argumentSet("a near match", "policer", true),
    )

    val ONE_PIECE_1 = onePiece("9782723488525", "Romance dawn", 1)
    val ONE_PIECE_2 = onePiece("9782723489898", "Aux prises avec Baggy et ses hommes", 2)
    val ONE_PIECE_3 = onePiece("9782723489904", "Piège", 3)
    val LA_SERPE_D_OR = NewBook(
      isbn13 = "9782012101340",
      kind = "BD",
      title = "La serpe d'or",
      authors = listOf(Author("René Goscinny", "WRITER"), Author("Albert Uderzo", "ARTIST")),
      series = SeriesEntry("Astérix", 2),
      publisher = "Hachette",
    )
    val EMILE = NewBook(
      isbn13 = "9782013224895",
      kind = "BOOK",
      title = "Émile et les détectives",
      authors = listOf(Author("Erich Kästner", "WRITER")),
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

    fun roman(number: Int) =
      NewBook(
        isbn13 = isbn(number),
        kind = "BOOK",
        title = "Roman " + number.toString().padStart(2, '0'),
        authors = listOf(Author("Anonyme", "WRITER")),
      )

    fun isbn(number: Int): String {
      val body = "978200" + number.toString().padStart(6, '0')
      val sum = body.withIndex().sumOf { (i, c) -> c.digitToInt() * if (i % 2 == 0) 1 else 3 }
      return body + (10 - sum % 10) % 10
    }
  }
}
