package fr.amory.libris.scenario

import fr.amory.libris.fixture.MutableClock
import fr.amory.libris.scenario.dsl.Author
import fr.amory.libris.scenario.dsl.Edition
import fr.amory.libris.scenario.dsl.Libris
import fr.amory.libris.scenario.dsl.NewEdition
import fr.amory.libris.scenario.dsl.Role.OWNER
import fr.amory.libris.scenario.dsl.Role.VIEWER
import fr.amory.libris.scenario.dsl.SeriesEntry
import fr.amory.libris.scenario.dsl.catalogue
import fr.amory.libris.scenario.dsl.hasAdded
import fr.amory.libris.scenario.dsl.hasCreated
import fr.amory.libris.scenario.dsl.latestEditions
import fr.amory.libris.scenario.dsl.removes
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import kotlin.time.Duration.Companion.minutes

@ScenarioTest
class HomeScenarios @Autowired constructor(private val libris: Libris, private val clock: MutableClock) {
  private val lea = libris.reader("lea", "Léa")

  @Test
  fun `S1 The latest ouvrages of the catalogue`() {
    // Given
    val tom = libris.reader("tom", "Tom")
    val salon = lea.hasCreated("Salon")
    lea.hasAdded(tom, OWNER, to = salon)
    lea.hasAdded(ROMANCE_DAWN, to = salon)
    clock.advance(1.minutes)
    tom.hasAdded(ASTERIX_LE_GAULOIS, to = salon)
    clock.advance(1.minutes)
    lea.hasAdded(EMILE, to = salon)

    // When
    val latest = lea.latestEditions()

    // Then
    latest.titles() shouldBe listOf(EMILE.title, ASTERIX_LE_GAULOIS.title, ROMANCE_DAWN.title)
  }

  @Test
  fun `S2 An ouvrage with several copies`() {
    // Given
    val salon = lea.hasCreated("Salon")
    lea.hasAdded(ROMANCE_DAWN, to = lea.defaultBookshelf)
    clock.advance(1.minutes)
    lea.hasAdded(ASTERIX_LE_GAULOIS, to = lea.defaultBookshelf)
    clock.advance(1.minutes)
    lea.hasAdded(EMILE, to = lea.defaultBookshelf)
    clock.advance(1.minutes)

    // When
    lea.hasAdded(ROMANCE_DAWN, to = salon)

    // Then
    lea.latestEditions().titles() shouldBe listOf(ROMANCE_DAWN.title, EMILE.title, ASTERIX_LE_GAULOIS.title)
  }

  @Test
  fun `S3 A copy removed, an earlier copy staying`() {
    // Given
    val salon = lea.hasCreated("Salon")
    lea.hasAdded(ROMANCE_DAWN, to = lea.defaultBookshelf)
    clock.advance(1.minutes)
    lea.hasAdded(ASTERIX_LE_GAULOIS, to = lea.defaultBookshelf)
    clock.advance(1.minutes)
    val mostRecent = lea.hasAdded(ROMANCE_DAWN, to = salon)
    lea.latestEditions().titles() shouldBe listOf(ROMANCE_DAWN.title, ASTERIX_LE_GAULOIS.title)

    // When
    lea.removes(mostRecent)

    // Then
    lea.latestEditions().titles() shouldBe listOf(ASTERIX_LE_GAULOIS.title, ROMANCE_DAWN.title)
  }

  @Test
  fun `S3 A copy removed, its last copy`() {
    // Given
    lea.hasAdded(ROMANCE_DAWN, to = lea.defaultBookshelf)
    clock.advance(1.minutes)
    val last = lea.hasAdded(ASTERIX_LE_GAULOIS, to = lea.defaultBookshelf)
    lea.latestEditions().titles() shouldBe listOf(ASTERIX_LE_GAULOIS.title, ROMANCE_DAWN.title)

    // When
    lea.removes(last)

    // Then
    lea.latestEditions().titles() shouldBe listOf(ROMANCE_DAWN.title)
  }

  @Test
  fun `S4 A bookshelf the reader does not belong to, an ouvrage whose only copy sits there`() {
    // Given
    val sam = libris.reader("sam", "Sam")
    lea.hasAdded(ROMANCE_DAWN, to = lea.defaultBookshelf)
    clock.advance(1.minutes)
    sam.hasAdded(ASTERIX_LE_GAULOIS, to = sam.defaultBookshelf)
    clock.advance(1.minutes)
    lea.hasAdded(EMILE, to = lea.defaultBookshelf)
    clock.advance(1.minutes)

    // When
    val before = lea.latestEditions()
    sam.hasAdded(lea, VIEWER, to = sam.defaultBookshelf)
    val after = lea.latestEditions()

    // Then
    before.titles() shouldBe listOf(EMILE.title, ROMANCE_DAWN.title)
    after.titles() shouldBe listOf(EMILE.title, ASTERIX_LE_GAULOIS.title, ROMANCE_DAWN.title)
  }

  @Test
  fun `S4 A bookshelf the reader does not belong to, an ouvrage with an earlier copy on the reader's`() {
    // Given
    val sam = libris.reader("sam", "Sam")
    lea.hasAdded(ROMANCE_DAWN, to = lea.defaultBookshelf)
    clock.advance(1.minutes)
    lea.hasAdded(ASTERIX_LE_GAULOIS, to = lea.defaultBookshelf)
    clock.advance(1.minutes)
    sam.hasAdded(ROMANCE_DAWN, to = sam.defaultBookshelf)
    clock.advance(1.minutes)
    lea.hasAdded(EMILE, to = lea.defaultBookshelf)
    clock.advance(1.minutes)

    // When
    val before = lea.latestEditions()
    sam.hasAdded(lea, VIEWER, to = sam.defaultBookshelf)
    val after = lea.latestEditions()

    // Then
    before.titles() shouldBe listOf(EMILE.title, ASTERIX_LE_GAULOIS.title, ROMANCE_DAWN.title)
    after.titles() shouldBe listOf(EMILE.title, ROMANCE_DAWN.title, ASTERIX_LE_GAULOIS.title)
  }

  @Test
  fun `S5 Ten ouvrages at most`() {
    // Given
    (1..11).forEach {
      lea.hasAdded(roman(it), to = lea.defaultBookshelf)
      clock.advance(1.minutes)
    }

    // When
    val latest = lea.latestEditions()

    // Then
    latest.titles() shouldBe (11 downTo 2).map { roman(it).title }
  }

  @Test
  fun `S6 Copies added at the same instant`() {
    // Given
    lea.hasAdded(ROMANCE_DAWN, EMILE, ASTERIX_LE_GAULOIS, to = lea.defaultBookshelf)

    // When
    val latest = lea.latestEditions()

    // Then
    latest.titles() shouldBe listOf(ASTERIX_LE_GAULOIS.title, EMILE.title, ROMANCE_DAWN.title)
    latest shouldBe lea.catalogue().editions
  }

  private fun List<Edition>.titles() =
    map { it.title }

  private companion object {
    val ROMANCE_DAWN = NewEdition(
      isbn13 = "9782723488525",
      kind = "MANGA",
      title = "Romance dawn",
      contributions = listOf(Author("Eiichirō Oda", "WRITER"), Author("Eiichirō Oda", "ARTIST")),
      series = SeriesEntry("One Piece", 1),
      publisher = "Glénat",
    )
    val ASTERIX_LE_GAULOIS = NewEdition(
      isbn13 = "9782012101333",
      kind = "BD",
      title = "Astérix le Gaulois",
      contributions = listOf(Author("René Goscinny", "WRITER"), Author("Albert Uderzo", "ARTIST")),
      series = SeriesEntry("Astérix", 1),
      publisher = "Hachette",
    )
    val EMILE = NewEdition(
      isbn13 = "9782013224895",
      kind = "BOOK",
      title = "Émile et les détectives",
      contributions = listOf(Author("Erich Kästner", "WRITER")),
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
