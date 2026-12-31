package fr.amory.libris.library.application.wish

import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind.MANGA
import fr.amory.libris.bibliography.domain.SeriesEntry
import fr.amory.libris.bibliography.domain.edition.Edition
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.domain.series.Series
import fr.amory.libris.bibliography.domain.series.SeriesId
import fr.amory.libris.bibliography.domain.series.SeriesVolume
import fr.amory.libris.bibliography.fixture.EditionsInMemory
import fr.amory.libris.bibliography.fixture.SeriesInMemory
import fr.amory.libris.library.application.CopyOnBookshelf
import fr.amory.libris.library.application.ReaderBookshelf
import fr.amory.libris.library.application.catalogue.HeldEdition
import fr.amory.libris.library.domain.bookshelf.Membership
import fr.amory.libris.library.domain.bookshelf.MembershipRole.OWNER
import fr.amory.libris.library.domain.bookshelf.MembershipRole.VIEWER
import fr.amory.libris.library.domain.wish.Wish
import fr.amory.libris.library.domain.wish.WishId
import fr.amory.libris.library.fixture.BookshelvesInMemory
import fr.amory.libris.library.fixture.CopiesInMemory
import fr.amory.libris.library.fixture.ReadersInMemory
import fr.amory.libris.library.fixture.WishesInMemory
import fr.amory.libris.library.fixture.bookshelfOwnedBy
import fr.amory.libris.library.fixture.copyOn
import fr.amory.libris.library.fixture.readerNamed
import io.kotest.matchers.collections.shouldContainExactlyInAnyOrder
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import java.time.Instant

class ListWishesTest {
  private val wishes = WishesInMemory()
  private val editions = EditionsInMemory().also { it.insert(ROMANCE_DAWN) }
  private val seriesRepository = SeriesInMemory().also { it.findOrInsert(ONE_PIECE) }
  private val bookshelves = BookshelvesInMemory()
  private val copies = CopiesInMemory()
  private val readers = ReadersInMemory()
  private val listWishes = ListWishes(wishes, editions, seriesRepository, bookshelves, copies, readers)

  @Test
  fun `a wish for an edition the reader has no copy of is listed with its series and no copy`() {
    // Given
    val samsBookshelf = bookshelfOwnedBy(SAM).also { bookshelves.insert(it) }
    copies.insert(copyOn(samsBookshelf, ROMANCE_DAWN.id))
    wishes.findOrInsert(Wish(WishId.new(), LEA.id, ROMANCE_DAWN.id, WISHED_AT))

    // When
    val listed = listWishes(LEA).editions

    // Then
    listed shouldBe listOf(
      WishedBy(
        HeldEdition(ROMANCE_DAWN, SeriesEntry("One piece", 1), emptyList()),
        listOf(ReaderWish(LEA.id, "Léa", WISHED_AT)),
      ),
    )
  }

  @Test
  fun `a wish for an edition the reader has a copy of is listed with that copy and its bookshelf`() {
    // Given
    val leasBookshelf = bookshelfOwnedBy(LEA).also { bookshelves.insert(it) }
    val leasCopy = copyOn(leasBookshelf, ROMANCE_DAWN.id).also { copies.insert(it) }
    wishes.findOrInsert(Wish(WishId.new(), LEA.id, ROMANCE_DAWN.id, WISHED_AT))

    // When
    val listed = listWishes(LEA).editions

    // Then
    listed.single().edition.copies shouldBe listOf(
      CopyOnBookshelf(leasCopy.id, ReaderBookshelf(leasBookshelf.id, "Bibliothèque de Léa", OWNER)),
    )
  }

  @Test
  fun `a reader who shares a bookshelf with the reader is named though they wish nothing, and no one else`() {
    // Given
    tomIsAGuestOfLea()
    readers.insert(SAM)
    bookshelves.insert(bookshelfOwnedBy(SAM))

    // When
    val listed = listWishes(LEA).readers

    // Then
    listed shouldBe listOf(TOM)
  }

  @Test
  fun `the wish of a reader who shares, for an edition the reader does not wish, is listed as theirs alone`() {
    // Given
    tomIsAGuestOfLea()
    wishes.findOrInsert(Wish(WishId.new(), TOM.id, ROMANCE_DAWN.id, WISHED_AT))

    // When
    val listed = listWishes(LEA).editions

    // Then
    listed shouldBe listOf(
      WishedBy(
        HeldEdition(ROMANCE_DAWN, SeriesEntry("One piece", 1), emptyList()),
        listOf(ReaderWish(TOM.id, "Tom", WISHED_AT)),
      ),
    )
  }

  @Test
  fun `an edition the reader and a reader who shares both wish is listed once, with the two wishes`() {
    // Given
    tomIsAGuestOfLea()
    wishes.findOrInsert(Wish(WishId.new(), LEA.id, ROMANCE_DAWN.id, WISHED_AT))
    wishes.findOrInsert(Wish(WishId.new(), TOM.id, ROMANCE_DAWN.id, WISHED_AT.plusSeconds(60)))

    // When
    val listed = listWishes(LEA).editions

    // Then
    listed.single().wishes shouldContainExactlyInAnyOrder listOf(
      ReaderWish(LEA.id, "Léa", WISHED_AT),
      ReaderWish(TOM.id, "Tom", WISHED_AT.plusSeconds(60)),
    )
  }

  @Test
  fun `the editions stand by their latest wish, whoever made it, the latest first`() {
    // Given
    tomIsAGuestOfLea()
    editions.insert(BAGGY)
    wishes.findOrInsert(Wish(WishId.new(), LEA.id, BAGGY.id, WISHED_AT.plusSeconds(60)))
    wishes.findOrInsert(Wish(WishId.new(), LEA.id, ROMANCE_DAWN.id, WISHED_AT))
    wishes.findOrInsert(Wish(WishId.new(), TOM.id, ROMANCE_DAWN.id, WISHED_AT.plusSeconds(120)))

    // When
    val listed = listWishes(LEA).editions

    // Then
    listed.map { it.edition.edition } shouldBe listOf(ROMANCE_DAWN, BAGGY)
  }

  private fun tomIsAGuestOfLea() {
    listOf(LEA, TOM).forEach(readers::insert)
    bookshelves.insert(bookshelfOwnedBy(LEA).withMember(Membership(TOM.id, VIEWER)))
  }
}

private val ONE_PIECE = Series(SeriesId.new(), "One piece")

private val ROMANCE_DAWN = Edition(
  id = EditionId.new(),
  isbn = null,
  kind = MANGA,
  title = "Romance dawn",
  subtitle = null,
  contributions = Contributions.of(emptyList()),
  seriesVolume = SeriesVolume(ONE_PIECE.id, 1),
  collection = null,
  publisher = null,
  publicationYear = null,
  language = null,
  pageCount = null,
  summary = null,
  coverName = null,
)

private val SAM = readerNamed("sam", "Sam")

private val LEA = readerNamed("lea", "Léa")

private val WISHED_AT = Instant.parse("2026-12-28T18:04:11Z")

private val TOM = readerNamed("tom", "Tom")

private val BAGGY = ROMANCE_DAWN.copy(id = EditionId.new(), title = "Aux prises avec Baggy et ses hommes")
