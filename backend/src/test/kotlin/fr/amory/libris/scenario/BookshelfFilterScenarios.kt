package fr.amory.libris.scenario

import fr.amory.libris.bibliography.fixture.OpenLibraryStubs
import fr.amory.libris.bibliography.fixture.recordedBytes
import fr.amory.libris.scenario.dsl.Author
import fr.amory.libris.scenario.dsl.Libris
import fr.amory.libris.scenario.dsl.NewEdition
import fr.amory.libris.scenario.dsl.SeriesEntry
import fr.amory.libris.scenario.dsl.awaitsCoverOf
import fr.amory.libris.scenario.dsl.catalogueOf
import fr.amory.libris.scenario.dsl.catalogueRowsOf
import fr.amory.libris.scenario.dsl.hasAdded
import fr.amory.libris.scenario.dsl.hasCreated
import fr.amory.libris.scenario.dsl.searches
import fr.amory.libris.scenario.dsl.seriesOf
import fr.amory.libris.scenario.dsl.unknownBookshelf
import io.kotest.matchers.collections.shouldBeEmpty
import io.kotest.matchers.collections.shouldContainExactlyInAnyOrder
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Disabled
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired

@ScenarioTest
class BookshelfFilterScenarios @Autowired constructor(
  private val libris: Libris,
  private val openLibrary: OpenLibraryStubs) {
  private val lea = libris.reader("lea", "Léa")

  @Test
  @Disabled("bookshelf-filter")
  fun `S1 The catalogue narrowed to a bookshelf`() {
    // Given
    val salon = lea.hasCreated("Salon")
    lea.hasAdded(ONE_PIECE_1, LA_SERPE_D_OR, to = lea.defaultBookshelf)
    lea.hasAdded(LA_SERPE_D_OR, EMILE, to = salon)

    // When
    val page = lea.catalogueOf(bookshelf = salon)

    // Then
    page.editions shouldBe lea.catalogueRowsOf(listOf("La serpe d'or", "Émile et les détectives"))
    page.editions.first().copies.map { it.bookshelf.name } shouldContainExactlyInAnyOrder
      listOf("Bibliothèque de Léa", "Salon")
    page.next shouldBe null
  }

  @Test
  @Disabled("bookshelf-filter")
  fun `S1 The catalogue narrowed to a bookshelf, fifty-one editions in two pages`() {
    // Given
    val salon = lea.hasCreated("Salon")
    (1..51).forEach { lea.hasAdded(roman(it), to = salon) }
    lea.hasAdded(EMILE, to = lea.defaultBookshelf)

    // When
    val firstPage = lea.catalogueOf(bookshelf = salon)

    // Then
    firstPage.editions.size shouldBe 50
    firstPage.editions.first().title shouldBe "Roman 01"
    firstPage.editions.last().title shouldBe "Roman 50"
    val secondPage = lea.catalogueOf(bookshelf = salon, after = firstPage.next.shouldNotBeNull())
    secondPage.editions.map { it.title } shouldBe listOf("Roman 51")
    secondPage.next shouldBe null
  }

  @Test
  @Disabled("bookshelf-filter")
  fun `S1 The catalogue narrowed to a bookshelf, a bookshelf with no copy`() {
    // Given
    val bureau = lea.hasCreated("Bureau")
    lea.hasAdded(EMILE, to = lea.defaultBookshelf)

    // When
    val page = lea.catalogueOf(bookshelf = bureau)

    // Then
    page.editions.shouldBeEmpty()
    page.next shouldBe null
  }

  @Test
  @Disabled("bookshelf-filter")
  fun `S2 The search within a bookshelf`() {
    // Given
    val salon = lea.hasCreated("Salon")
    lea.hasAdded(ONE_PIECE_1, LA_SERPE_D_OR, to = lea.defaultBookshelf)
    lea.hasAdded(ONE_PIECE_2, EMILE, to = salon)

    // When
    val answer = lea.searches("one piece", on = salon)

    // Then
    answer.editions shouldBe lea.catalogueRowsOf(listOf("Aux prises avec Baggy et ses hommes"))
    answer.near shouldBe false
  }

  @Test
  @Disabled("bookshelf-filter")
  fun `S3 The series of a bookshelf`() {
    // Given
    val salon = lea.hasCreated("Salon")
    lea.hasAdded(ONE_PIECE_1, LA_SERPE_D_OR, to = lea.defaultBookshelf)
    lea.hasAdded(ONE_PIECE_2, EMILE, to = salon)

    // When
    val series = lea.seriesOf(salon)

    // Then
    series.map { it.name } shouldBe listOf("One piece")
  }

  @Test
  @Disabled("bookshelf-filter")
  fun `S3 The series of a bookshelf, the count and the cover those of the bookshelf`() {
    // Given
    val salon = lea.hasCreated("Salon")
    openLibrary.hasCover(ONE_PIECE_1.isbn13, TALL_JPEG)
    openLibrary.hasCover(ONE_PIECE_2.isbn13, SMALL_WEBP, "image/webp")
    lea.hasAdded(ONE_PIECE_1.from("Open Library"), to = lea.defaultBookshelf)
    lea.hasAdded(ONE_PIECE_2.from("Open Library"), ONE_PIECE_3, to = salon)
    lea.awaitsCoverOf(ONE_PIECE_1.isbn13)
    val coverOfTome2 = lea.awaitsCoverOf(ONE_PIECE_2.isbn13)

    // When
    val onePiece = lea.seriesOf(salon).single()

    // Then
    onePiece.editionCount shouldBe 2
    onePiece.coverUrl shouldBe coverOfTome2
  }

  @Test
  @Disabled("bookshelf-filter")
  fun `S3 The series of a bookshelf, the kind read over its editions on the bookshelf`() {
    // Given
    val salon = lea.hasCreated("Salon")
    lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)
    lea.hasAdded(ONE_PIECE_EN_ALBUM, to = salon)

    // When
    val onePiece = lea.seriesOf(salon).single()

    // Then
    onePiece.kind shouldBe "BD"
  }

  @Test
  @Disabled("bookshelf-filter")
  fun `S4 A bookshelf that is not the reader's`() {
    // Given
    val sam = libris.reader("sam", "Sam")
    sam.hasAdded(ONE_PIECE_1, to = sam.defaultBookshelf)
    lea.hasAdded(EMILE, to = lea.defaultBookshelf)

    // When
    val page = lea.catalogueOf(bookshelf = sam.defaultBookshelf)

    // Then
    page.editions.shouldBeEmpty()
    page.next shouldBe null
  }

  @Test
  @Disabled("bookshelf-filter")
  fun `S4 A bookshelf that is not the reader's, an id that names no bookshelf`() {
    // Given
    lea.hasAdded(EMILE, to = lea.defaultBookshelf)

    // When
    val page = lea.catalogueOf(bookshelf = libris.unknownBookshelf())

    // Then
    page.editions.shouldBeEmpty()
    page.next shouldBe null
  }

  @Test
  @Disabled("bookshelf-filter")
  fun `S4 A bookshelf that is not the reader's, its series`() {
    // Given
    val sam = libris.reader("sam", "Sam")
    sam.hasAdded(ONE_PIECE_1, to = sam.defaultBookshelf)
    lea.hasAdded(LA_SERPE_D_OR, to = lea.defaultBookshelf)

    // When
    val series = lea.seriesOf(sam.defaultBookshelf)

    // Then
    series.shouldBeEmpty()
  }

  @Test
  @Disabled("bookshelf-filter")
  fun `S4 A bookshelf that is not the reader's, the series of an id that names no bookshelf`() {
    // Given
    lea.hasAdded(LA_SERPE_D_OR, to = lea.defaultBookshelf)

    // When
    val series = lea.seriesOf(libris.unknownBookshelf())

    // Then
    series.shouldBeEmpty()
  }

  private companion object {
    val TALL_JPEG = recordedBytes("covers/tall.jpg")
    val SMALL_WEBP = recordedBytes("covers/small.webp")

    val ONE_PIECE_1 = onePiece("9782723488525", "Romance dawn", 1)
    val ONE_PIECE_2 = onePiece("9782723489898", "Aux prises avec Baggy et ses hommes", 2)
    val ONE_PIECE_3 = onePiece("9782723489904", "Piège", 3)
    val ONE_PIECE_EN_ALBUM = ONE_PIECE_2.copy(kind = "BD")
    val LA_SERPE_D_OR = NewEdition(
      isbn13 = "9782012101340",
      kind = "BD",
      title = "La serpe d'or",
      contributions = listOf(Author("René Goscinny", "WRITER"), Author("Albert Uderzo", "ARTIST")),
      series = SeriesEntry("Astérix", 2),
      publisher = "Hachette",
    )
    val EMILE = NewEdition(
      isbn13 = "9782013224895",
      kind = "BOOK",
      title = "Émile et les détectives",
      contributions = listOf(Author("Erich Kästner", "WRITER")),
    )

    fun NewEdition.from(coverSource: String) =
      copy(coverSource = coverSource)

    fun onePiece(isbn: String, title: String, volume: Int) =
      NewEdition(
        isbn13 = isbn,
        kind = "MANGA",
        title = title,
        contributions = listOf(Author("Eiichirō Oda", "WRITER")),
        series = SeriesEntry("One piece", volume),
        publisher = "Glénat",
      )

    fun roman(number: Int) =
      NewEdition(
        isbn13 = isbn(number),
        kind = "BOOK",
        title = "Roman " + number.toString().padStart(2, '0'),
        contributions = listOf(Author("Anonyme", "WRITER")),
      )

    fun isbn(number: Int): String {
      val body = "978200" + number.toString().padStart(6, '0')
      val sum = body.withIndex().sumOf { (i, c) -> c.digitToInt() * if (i % 2 == 0) 1 else 3 }
      return body + (10 - sum % 10) % 10
    }
  }
}
