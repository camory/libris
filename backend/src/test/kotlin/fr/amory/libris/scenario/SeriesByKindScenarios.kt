package fr.amory.libris.scenario

import fr.amory.libris.bibliography.fixture.OpenLibraryStubs
import fr.amory.libris.bibliography.fixture.recordedBytes
import fr.amory.libris.scenario.dsl.Author
import fr.amory.libris.scenario.dsl.Libris
import fr.amory.libris.scenario.dsl.NewEdition
import fr.amory.libris.scenario.dsl.SeriesEntry
import fr.amory.libris.scenario.dsl.SeriesNameKinds
import fr.amory.libris.scenario.dsl.adds
import fr.amory.libris.scenario.dsl.awaitsCoverOf
import fr.amory.libris.scenario.dsl.details
import fr.amory.libris.scenario.dsl.editionOf
import fr.amory.libris.scenario.dsl.hasAdded
import fr.amory.libris.scenario.dsl.hasCreated
import fr.amory.libris.scenario.dsl.hasSaved
import fr.amory.libris.scenario.dsl.opens
import fr.amory.libris.scenario.dsl.saves
import fr.amory.libris.scenario.dsl.series
import fr.amory.libris.scenario.dsl.seriesNameKinds
import fr.amory.libris.scenario.dsl.seriesNames
import fr.amory.libris.scenario.dsl.seriesOf
import io.kotest.matchers.collections.shouldContainExactlyInAnyOrder
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Disabled
import org.junit.jupiter.api.Test
import org.junit.jupiter.params.ParameterizedTest
import org.junit.jupiter.params.provider.Arguments.argumentSet
import org.junit.jupiter.params.provider.FieldSource
import org.springframework.beans.factory.annotation.Autowired

@ScenarioTest
class SeriesByKindScenarios @Autowired constructor(
  private val libris: Libris,
  private val openLibrary: OpenLibraryStubs) {
  private val lea = libris.reader("lea", "Léa")

  @Test
  @Disabled("series-by-kind")
  fun `S1 An ouvrage lands on the series of its name and its kind, a kind the house holds`() {
    // Given
    lea.hasAdded(ONE_PIECE_1, ONE_PIECE_2, to = lea.defaultBookshelf)

    // When
    lea.adds(ONE_PIECE_3, to = lea.defaultBookshelf)

    // Then
    val onePiece = lea.series().single()
    onePiece.kind shouldBe "MANGA"
    lea.opens(onePiece).value.editions.map { it.title } shouldContainExactlyInAnyOrder listOf(
      "Romance dawn",
      "Aux prises avec Baggy et ses hommes",
      "Une vérité qui blesse",
    )
  }

  @Test
  @Disabled("series-by-kind")
  fun `S1 An ouvrage lands on the series of its name and its kind, a kind the house lacks`() {
    // Given
    lea.hasAdded(ONE_PIECE_1, ONE_PIECE_2, to = lea.defaultBookshelf)

    // When
    lea.adds(ONE_PIECE_NOVEL_A_1, to = lea.defaultBookshelf)

    // Then
    lea.series().map { Triple(it.name, it.kind, it.editionCount) } shouldContainExactlyInAnyOrder listOf(
      Triple("One piece", "MANGA", 2),
      Triple("One piece", "BOOK", 1),
    )
  }

  @Test
  @Disabled("series-by-kind")
  fun `S2 An ouvrage whose kind changes changes series, a kind the house holds`() {
    // Given
    lea.hasAdded(ASTERIX_1, ASTERIX_2, ASTERIX_3_AS_A_LIVRE, to = lea.defaultBookshelf)

    // When
    lea.saves(lea.editionOf(ASTERIX_3_AS_A_LIVRE.isbn13), ASTERIX_3_AS_A_LIVRE.details.copy(kind = "BD"))

    // Then
    lea.series().map { Triple(it.name, it.kind, it.editionCount) } shouldContainExactlyInAnyOrder listOf(
      Triple("Astérix", "BD", 3),
    )
  }

  @Test
  @Disabled("series-by-kind")
  fun `S2 An ouvrage whose kind changes changes series, a kind the house lacks`() {
    // Given
    lea.hasAdded(ONE_PIECE_1, ONE_PIECE_2, to = lea.defaultBookshelf)

    // When
    lea.saves(lea.editionOf(ONE_PIECE_2.isbn13), ONE_PIECE_2.details.copy(kind = "BOOK"))

    // Then
    lea.series().map { Triple(it.name, it.kind, it.editionCount) } shouldContainExactlyInAnyOrder listOf(
      Triple("One piece", "MANGA", 1),
      Triple("One piece", "BOOK", 1),
    )
  }

  @Test
  @Disabled("series-by-kind")
  fun `S3 A name is spelled one way whatever the kind, a respelling`() {
    // Given
    lea.hasAdded(ONE_PIECE_1, ONE_PIECE_2, ONE_PIECE_NOVEL_A_1, to = lea.defaultBookshelf)

    // When
    lea.saves(
      lea.editionOf(ONE_PIECE_1.isbn13),
      ONE_PIECE_1.details.copy(series = SeriesEntry("ONE PIECE", 1)),
    )

    // Then
    lea.series().map { it.name to it.kind } shouldContainExactlyInAnyOrder listOf(
      "ONE PIECE" to "MANGA",
      "ONE PIECE" to "BOOK",
    )
    lea.seriesNames() shouldBe listOf("ONE PIECE")
  }

  @Test
  @Disabled("series-by-kind")
  fun `S3 A name is spelled one way whatever the kind, an add under another kind`() {
    // Given
    lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)

    // When
    lea.adds(ONE_PIECE_NOVEL_A_1.copy(series = SeriesEntry("one piece", 1)), to = lea.defaultBookshelf)

    // Then
    lea.series().map { it.name to it.kind } shouldContainExactlyInAnyOrder listOf(
      "One piece" to "MANGA",
      "One piece" to "BOOK",
    )
  }

  @Test
  @Disabled("series-by-kind")
  fun `S4 A name under several kinds is listed once per kind`() {
    // Given
    openLibrary.hasCover(ONE_PIECE_1.isbn13, TALL_JPEG)
    openLibrary.hasCover(ONE_PIECE_NOVEL_A_1.isbn13, SMALL_WEBP, "image/webp")
    lea.hasAdded(
      ONE_PIECE_1.from("Open Library"),
      ONE_PIECE_2,
      ONE_PIECE_3,
      ONE_PIECE_NOVEL_A_1.from("Open Library"),
      ONE_PIECE_NOVEL_A_2,
      to = lea.defaultBookshelf,
    )
    val coverOfTheManga = lea.awaitsCoverOf(ONE_PIECE_1.isbn13)
    val coverOfTheLivres = lea.awaitsCoverOf(ONE_PIECE_NOVEL_A_1.isbn13)

    // When
    val series = lea.series()

    // Then
    series.map { it.name } shouldBe listOf("One piece", "One piece")
    val manga = series.single { it.kind == "MANGA" }
    manga.editionCount shouldBe 3
    manga.coverUrl shouldBe coverOfTheManga
    val livres = series.single { it.kind == "BOOK" }
    livres.editionCount shouldBe 2
    livres.coverUrl shouldBe coverOfTheLivres
  }

  @Test
  @Disabled("series-by-kind")
  fun `S5 A series says whether its name is shared, shared`() {
    // Given
    lea.hasAdded(ONE_PIECE_1, ONE_PIECE_NOVEL_A_1, ASTERIX_1, to = lea.defaultBookshelf)

    // When
    val series = lea.series()

    // Then
    series.map { Triple(it.name, it.kind, it.sharesName) } shouldContainExactlyInAnyOrder listOf(
      Triple("One piece", "MANGA", true),
      Triple("One piece", "BOOK", true),
      Triple("Astérix", "BD", false),
    )
  }

  @Test
  @Disabled("series-by-kind")
  fun `S5 A series says whether its name is shared, shared and filtered`() {
    // Given
    val salon = lea.hasCreated("Salon")
    lea.hasAdded(ONE_PIECE_1, to = salon)
    lea.hasAdded(ONE_PIECE_NOVEL_A_1, to = lea.defaultBookshelf)

    // When
    val onePiece = lea.seriesOf(salon).single()

    // Then
    onePiece.kind shouldBe "MANGA"
    onePiece.sharesName shouldBe true
  }

  @Test
  @Disabled("series-by-kind")
  fun `S5 A series says whether its name is shared, not shared`() {
    // Given
    val sam = libris.reader("sam", "Sam")
    lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)
    sam.hasAdded(ONE_PIECE_NOVEL_A_1, to = sam.defaultBookshelf)

    // When
    val onePiece = lea.series().single()

    // Then
    onePiece.kind shouldBe "MANGA"
    onePiece.sharesName shouldBe false
  }

  @ParameterizedTest(name = "S8 The page of a series shows the editions of its kind, {argumentSetName}")
  @FieldSource("PAGES")
  @Disabled("series-by-kind")
  fun `S8 The page of a series shows the editions of its kind`(kind: String, titles: List<String>) {
    // Given
    lea.hasAdded(ONE_PIECE_1, ONE_PIECE_3, ONE_PIECE_NOVEL_A_1, ONE_PIECE_NOVEL_A_2, to = lea.defaultBookshelf)
    val series = lea.series().single { it.kind == kind }

    // When
    val page = lea.opens(series).value

    // Then
    page.editions.map { it.title } shouldContainExactlyInAnyOrder titles
    page.kind shouldBe kind
    page.editionCount shouldBe 2
    page.sharesName shouldBe true
  }

  @Test
  @Disabled("series-by-kind")
  fun `S9 The series field follows the kind of the form`() {
    // Given
    lea.hasAdded(ONE_PIECE_1, ONE_PIECE_NOVEL_A_1, ASTERIX_1, TINTIN_1, to = lea.defaultBookshelf)
    lea.hasSaved(lea.editionOf(TINTIN_1.isbn13), TINTIN_1.details.copy(series = SeriesEntry("Astérix", 2)))

    // When
    val names = lea.seriesNameKinds()

    // Then
    names shouldContainExactlyInAnyOrder listOf(
      SeriesNameKinds("One piece", setOf("MANGA", "BOOK")),
      SeriesNameKinds("Astérix", setOf("BD")),
    )
  }

  private companion object {
    val PAGES = listOf(
      argumentSet("the manga", "MANGA", listOf("Romance dawn", "Une vérité qui blesse")),
      argumentSet("the livres", "BOOK", listOf("Novel A", "Novel A, tome 2")),
    )

    val TALL_JPEG = recordedBytes("covers/tall.jpg")
    val SMALL_WEBP = recordedBytes("covers/small.webp")

    val ONE_PIECE_1 = onePiece("9782723488525", "MANGA", "Romance dawn", 1, "Eiichirō Oda")
    val ONE_PIECE_2 = onePiece("9782723489898", "MANGA", "Aux prises avec Baggy et ses hommes", 2, "Eiichirō Oda")
    val ONE_PIECE_3 = onePiece("9782723489904", "MANGA", "Une vérité qui blesse", 3, "Eiichirō Oda")
    val ONE_PIECE_NOVEL_A_1 = onePiece("9782344041284", "BOOK", "Novel A", 1, "Shō Hinata")
    val ONE_PIECE_NOVEL_A_2 = onePiece("9782344041291", "BOOK", "Novel A, tome 2", 2, "Shō Hinata")
    val ASTERIX_1 = asterix("9782012101333", "BD", "Astérix le Gaulois", 1)
    val ASTERIX_2 = asterix("9782012101340", "BD", "La serpe d'or", 2)
    val ASTERIX_3_AS_A_LIVRE = asterix("9782012101357", "BOOK", "Astérix et les Goths", 3)

    val TINTIN_1 = edition("9782203001015", "BD", "Tintin au Congo", SeriesEntry("Tintin", 1), "Hergé")

    fun NewEdition.from(coverSource: String) =
      copy(coverSource = coverSource)

    fun onePiece(isbn: String, kind: String, title: String, volume: Int, author: String) =
      edition(isbn, kind, title, SeriesEntry("One piece", volume), author)

    fun asterix(isbn: String, kind: String, title: String, volume: Int) =
      edition(isbn, kind, title, SeriesEntry("Astérix", volume), "René Goscinny")

    fun edition(isbn: String, kind: String, title: String, series: SeriesEntry, author: String) =
      NewEdition(
        isbn13 = isbn,
        kind = kind,
        title = title,
        contributions = listOf(Author(author, "WRITER")),
        series = series,
        language = "fr",
      )
  }
}
