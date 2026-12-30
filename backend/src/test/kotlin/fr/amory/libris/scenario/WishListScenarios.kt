package fr.amory.libris.scenario

import fr.amory.libris.fixture.MutableClock
import fr.amory.libris.scenario.dsl.Author
import fr.amory.libris.scenario.dsl.Copy
import fr.amory.libris.scenario.dsl.KnownReader
import fr.amory.libris.scenario.dsl.Libris
import fr.amory.libris.scenario.dsl.NOT_FOUND
import fr.amory.libris.scenario.dsl.NewEdition
import fr.amory.libris.scenario.dsl.NewEditionWithoutIsbn
import fr.amory.libris.scenario.dsl.Role.VIEWER
import fr.amory.libris.scenario.dsl.SeriesEntry
import fr.amory.libris.scenario.dsl.Wish
import fr.amory.libris.scenario.dsl.adds
import fr.amory.libris.scenario.dsl.asks
import fr.amory.libris.scenario.dsl.catalogue
import fr.amory.libris.scenario.dsl.editionOf
import fr.amory.libris.scenario.dsl.hasAdded
import fr.amory.libris.scenario.dsl.hasCreated
import fr.amory.libris.scenario.dsl.hasWished
import fr.amory.libris.scenario.dsl.opens
import fr.amory.libris.scenario.dsl.opensWishes
import fr.amory.libris.scenario.dsl.takesBackWishFor
import fr.amory.libris.scenario.dsl.whoWishesOnCardOf
import fr.amory.libris.scenario.dsl.whoWishesOnPageOf
import fr.amory.libris.scenario.dsl.wish
import fr.amory.libris.scenario.dsl.wishFor
import fr.amory.libris.scenario.dsl.wishedEditions
import fr.amory.libris.scenario.dsl.wishes
import io.kotest.matchers.collections.shouldBeEmpty
import io.kotest.matchers.collections.shouldContainExactlyInAnyOrder
import io.kotest.matchers.collections.shouldHaveSize
import io.kotest.matchers.nulls.shouldBeNull
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Disabled
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import kotlin.time.Duration.Companion.days
import kotlin.time.Duration.Companion.minutes

@ScenarioTest
class WishListScenarios @Autowired constructor(private val libris: Libris, private val clock: MutableClock) {
  private val lea = libris.reader("lea", "Léa")
  private val tom = libris.reader("tom", "Tom")
  private val sam = libris.reader("sam", "Sam")

  @Test
  @Disabled("wish-list")
  fun `S1 A reader wishes an ouvrage Libris holds`() {
    // Given
    tom.hasAdded(ONE_PIECE_1, to = tom.defaultBookshelf)
    val edition = tom.editionOf(ONE_PIECE_1.isbn13)

    // When
    val wish = lea.wishes(edition).value

    // Then
    wish shouldBe Wish(clock.instant())
    val wished = lea.wishedEditions().single()
    wished.id shouldBe edition.id
    wished.wishes shouldBe listOf(lea.wish(at = wish.wishedAt))
    wished.copies.shouldBeEmpty()
    tom.opens(edition).value.copies shouldHaveSize 1
  }

  @Test
  @Disabled("wish-list")
  fun `S2 A reader wishes an ouvrage Libris does not hold, with an ISBN`() {
    // When
    val wished = lea.wishes(ONE_PIECE_1).value

    // Then
    val card = lea.asks(ONE_PIECE_1.isbn13).value
    card.id shouldBe wished.editionId
    card.title shouldBe "Romance dawn"
    card.publisher shouldBe "Glénat"
    card.copies.shouldBeEmpty()
    wished.myWish shouldBe Wish(clock.instant())
    lea.whoWishesOnCardOf(ONE_PIECE_1.isbn13).myWish shouldBe wished.myWish
  }

  @Test
  @Disabled("wish-list")
  fun `S2 A reader wishes an ouvrage Libris does not hold, without ISBN`() {
    // When
    val wished = lea.wishes(LE_CADEAU_DE_CESAR).value

    // Then
    val row = lea.wishedEditions().single()
    row.id shouldBe wished.editionId
    val edition = lea.opens(row.edition).value
    edition.isbn13.shouldBeNull()
    edition.title shouldBe "Le Cadeau de César"
    edition.copies.shouldBeEmpty()
    lea.whoWishesOnPageOf(edition).myWish shouldBe wished.myWish
  }

  @Test
  @Disabled("wish-list")
  fun `S3 Wishing twice keeps the first wish`() {
    // Given
    val edition = lea.hasWished(ONE_PIECE_1)
    val yesterday = clock.instant()
    clock.advance(1.days)

    // When
    val wish = lea.wishes(edition).value

    // Then
    wish shouldBe Wish(yesterday)
    lea.wishedEditions().single().wishes shouldBe listOf(lea.wish(at = yesterday))
  }

  @Test
  @Disabled("wish-list")
  fun `S4 The reader takes their wish back`() {
    // Given
    val edition = lea.hasWished(ONE_PIECE_1)

    // When
    val answer = lea.takesBackWishFor(edition)

    // Then
    answer.refusal.shouldBeNull()
    lea.wishedEditions().shouldBeEmpty()
    val card = lea.asks(ONE_PIECE_1.isbn13).value
    card.id shouldBe edition.id
    lea.whoWishesOnCardOf(ONE_PIECE_1.isbn13).myWish.shouldBeNull()
  }

  @Test
  @Disabled("wish-list")
  fun `S6 A wish ends when its reader adds a copy, the add from the lookup on the default bookshelf`() {
    // Given
    lea.hasAdded(tom, VIEWER, to = lea.defaultBookshelf)
    val edition = lea.hasWished(ONE_PIECE_1)
    val toms = tom.hasWished(edition)

    // When
    lea.adds(ONE_PIECE_1, to = lea.defaultBookshelf).value

    // Then
    val who = lea.whoWishesOnCardOf(ONE_PIECE_1.isbn13)
    who.myWish.shouldBeNull()
    who.wishes shouldBe listOf(tom.wish(at = toms.wishedAt))
  }

  @Test
  @Disabled("wish-list")
  fun `S6 A wish ends when its reader adds a copy, the add from the lookup on another bookshelf the reader owns`() {
    // Given
    lea.hasAdded(tom, VIEWER, to = lea.defaultBookshelf)
    val salon = lea.hasCreated("Salon")
    val edition = lea.hasWished(ONE_PIECE_1)
    val toms = tom.hasWished(edition)

    // When
    lea.adds(ONE_PIECE_1, to = salon).value

    // Then
    val who = lea.whoWishesOnCardOf(ONE_PIECE_1.isbn13)
    who.myWish.shouldBeNull()
    who.wishes shouldBe listOf(tom.wish(at = toms.wishedAt))
  }

  @Test
  @Disabled("wish-list")
  fun `S6 A wish ends when its reader adds a copy, the add by the edition's id`() {
    // Given
    lea.hasAdded(tom, VIEWER, to = lea.defaultBookshelf)
    val edition = lea.hasWished(ONE_PIECE_1)
    val toms = tom.hasWished(edition)

    // When
    lea.adds(edition, to = lea.defaultBookshelf).value

    // Then
    val who = lea.whoWishesOnPageOf(edition)
    who.myWish.shouldBeNull()
    who.wishes shouldBe listOf(tom.wish(at = toms.wishedAt))
  }

  @Test
  @Disabled("wish-list")
  fun `S6 A wish ends when its reader adds a copy, a copy added by another reader ends nothing`() {
    // Given
    tom.hasAdded(lea, VIEWER, to = tom.defaultBookshelf)
    val edition = lea.hasWished(ONE_PIECE_1)
    val leas = lea.wishFor(edition)

    // When
    val added = tom.adds(ONE_PIECE_1, to = tom.defaultBookshelf).value

    // Then
    lea.opens(edition).value.copies shouldBe listOf(Copy(added.id, added.bookshelf))
    lea.whoWishesOnPageOf(edition).myWish shouldBe leas
  }

  @Test
  @Disabled("wish-list")
  fun `S7 A wish becomes a copy from the ouvrage's page`() {
    // Given
    lea.hasAdded(tom, VIEWER, to = lea.defaultBookshelf)
    val edition = tom.hasWished(LE_CADEAU_DE_CESAR)
    val toms = tom.wishFor(edition)

    // When
    val added = lea.adds(edition, to = lea.defaultBookshelf).value

    // Then
    added.editionId shouldBe edition.id
    added.bookshelf shouldBe lea.defaultBookshelf
    lea.catalogue().editions.map { it.id } shouldBe listOf(edition.id)
    lea.opens(edition).value.copies shouldBe listOf(Copy(added.id, added.bookshelf))
    lea.whoWishesOnPageOf(edition).wishes shouldBe listOf(tom.wish(at = toms.wishedAt))
  }

  @Test
  @Disabled("wish-list")
  fun `S8 The card names who wishes the ouvrage, with a copy of the reader's`() {
    // Given
    lea.hasAdded(tom, VIEWER, to = lea.defaultBookshelf)
    lea.hasAdded(sam, VIEWER, to = lea.defaultBookshelf)
    lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)
    val edition = lea.editionOf(ONE_PIECE_1.isbn13)
    val leas = lea.hasWished(edition)
    val toms = tom.hasWished(edition)
    val sams = sam.hasWished(edition)

    // When
    val onCard = lea.whoWishesOnCardOf(ONE_PIECE_1.isbn13)
    val onPage = lea.whoWishesOnPageOf(edition)

    // Then
    onCard.myWish shouldBe leas
    onCard.wishes shouldContainExactlyInAnyOrder listOf(tom.wish(at = toms.wishedAt), sam.wish(at = sams.wishedAt))
    onPage.myWish shouldBe leas
    onPage.wishes shouldContainExactlyInAnyOrder onCard.wishes
  }

  @Test
  @Disabled("wish-list")
  fun `S8 The card names who wishes the ouvrage, without a copy of the reader's`() {
    // Given
    lea.hasAdded(tom, VIEWER, to = lea.defaultBookshelf)
    val edition = tom.hasWished(ONE_PIECE_1)
    val toms = tom.wishFor(edition)

    // When
    val onCard = lea.whoWishesOnCardOf(ONE_PIECE_1.isbn13)
    val onPage = lea.whoWishesOnPageOf(edition)

    // Then
    onCard.myWish.shouldBeNull()
    onCard.wishes shouldBe listOf(tom.wish(at = toms.wishedAt))
    onPage.myWish.shouldBeNull()
    onPage.wishes shouldBe onCard.wishes
  }

  @Test
  @Disabled("wish-list")
  fun `S9 A wish is seen by the readers who share with its reader`() {
    // Given
    val salon = tom.hasCreated("Salon")
    tom.hasAdded(lea, VIEWER, to = salon)
    val edition = lea.hasWished(ONE_PIECE_1)
    val leas = lea.wishFor(edition)

    // When
    val tomsCard = tom.whoWishesOnCardOf(ONE_PIECE_1.isbn13)
    val tomsWishes = tom.opensWishes().value
    val samsCard = sam.whoWishesOnCardOf(ONE_PIECE_1.isbn13)
    val samsWishes = sam.opensWishes().value

    // Then
    tomsCard.wishes shouldBe listOf(lea.wish(at = leas.wishedAt))
    tomsWishes.editions.single().wishes shouldBe listOf(lea.wish(at = leas.wishedAt))
    tomsWishes.readers shouldBe listOf(KnownReader(lea.id, "Léa"))
    samsCard.wishes.shouldBeEmpty()
    samsWishes.editions.shouldBeEmpty()
    samsWishes.readers.shouldBeEmpty()
  }

  @Test
  @Disabled("wish-list")
  fun `S10 The ouvrage's page opens through a wish, the reader's wish`() {
    // Given
    val edition = lea.hasWished(ONE_PIECE_1)

    // When
    val answer = lea.opens(edition)

    // Then
    val page = answer.value
    page.title shouldBe "Romance dawn"
    page.copies.shouldBeEmpty()
  }

  @Test
  @Disabled("wish-list")
  fun `S10 The ouvrage's page opens through a wish, the wish of a reader who shares with them`() {
    // Given
    lea.hasAdded(tom, VIEWER, to = lea.defaultBookshelf)
    val edition = tom.hasWished(ONE_PIECE_1)

    // When
    val answer = lea.opens(edition)

    // Then
    val page = answer.value
    page.title shouldBe "Romance dawn"
    page.copies.shouldBeEmpty()
  }

  @Test
  @Disabled("wish-list")
  fun `S10 The ouvrage's page opens through a wish, the wish of a reader who does not`() {
    // Given
    val edition = tom.hasWished(ONE_PIECE_1)

    // When
    val answer = lea.opens(edition)

    // Then
    answer.refusal shouldBe NOT_FOUND
  }

  @Test
  @Disabled("wish-list")
  fun `S11 The wishes of everyone newest first`() {
    // Given
    lea.hasAdded(tom, VIEWER, to = lea.defaultBookshelf)
    val onePiece = lea.hasWished(ONE_PIECE_1)
    val leas = clock.instant()
    clock.advance(1.minutes)
    val asterix = tom.hasWished(ASTERIX_LE_GAULOIS)
    clock.advance(1.minutes)
    val cadeau = lea.hasWished(LE_CADEAU_DE_CESAR)
    clock.advance(1.minutes)
    tom.hasWished(onePiece)
    val toms = clock.instant()

    // When
    val wished = lea.opensWishes().value.editions

    // Then
    wished.map { it.id } shouldBe listOf(onePiece.id, cadeau.id, asterix.id)
    wished.first().wishes shouldBe listOf(tom.wish(at = toms), lea.wish(at = leas))
  }

  @Test
  @Disabled("wish-list")
  fun `S12 The reader chooses whose wishes show`() {
    // Given
    val zoe = libris.reader("zoe", "Zoé")
    lea.hasAdded(tom, VIEWER, to = lea.defaultBookshelf)
    lea.hasAdded(sam, VIEWER, to = lea.defaultBookshelf)
    tom.hasWished(ONE_PIECE_1)
    zoe.hasWished(ASTERIX_LE_GAULOIS)

    // When
    val wishes = lea.opensWishes().value

    // Then
    wishes.readers shouldBe listOf(KnownReader(sam.id, "Sam"), KnownReader(tom.id, "Tom"))
    wishes.editions.map { it.isbn13 } shouldBe listOf(ONE_PIECE_1.isbn13)
  }

  @Test
  @Disabled("wish-list")
  fun `S13 A row says the ouvrage is in the catalogue`() {
    // Given
    lea.hasAdded(tom, VIEWER, to = lea.defaultBookshelf)
    val copy = lea.hasAdded(ONE_PIECE_1, to = lea.defaultBookshelf)
    tom.hasWished(lea.editionOf(ONE_PIECE_1.isbn13))
    clock.advance(1.minutes)
    tom.hasWished(ASTERIX_LE_GAULOIS)

    // When
    val wished = lea.wishedEditions()

    // Then
    wished.map { it.isbn13 to it.copies } shouldBe listOf(
      ASTERIX_LE_GAULOIS.isbn13 to emptyList(),
      ONE_PIECE_1.isbn13 to listOf(copy),
    )
  }

  private companion object {
    val ONE_PIECE_1 = NewEdition(
      isbn13 = "9782723488525",
      kind = "MANGA",
      title = "Romance dawn",
      contributions = listOf(Author("Eiichirō Oda", "WRITER")),
      series = SeriesEntry("One piece", 1),
      publisher = "Glénat",
    )

    val ASTERIX_LE_GAULOIS = NewEdition(
      isbn13 = "9782012101333",
      kind = "BD",
      title = "Astérix le Gaulois",
      contributions = listOf(Author("René Goscinny", "WRITER"), Author("Albert Uderzo", "ARTIST")),
      series = SeriesEntry("Astérix", 1),
      language = "fr",
    )

    val LE_CADEAU_DE_CESAR = NewEditionWithoutIsbn(
      kind = "BD",
      title = "Le Cadeau de César",
      contributions = listOf(Author("René Goscinny", "WRITER"), Author("Albert Uderzo", "ARTIST")),
      series = SeriesEntry("Astérix", 21),
      publisher = "Dargaud",
      publicationYear = 1974,
    )
  }
}
