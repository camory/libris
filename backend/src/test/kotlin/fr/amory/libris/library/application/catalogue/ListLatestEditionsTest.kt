package fr.amory.libris.library.application.catalogue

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
import fr.amory.libris.library.application.ReaderBookshelf
import fr.amory.libris.library.application.lookup.CopyOnBookshelf
import fr.amory.libris.library.domain.bookshelf.Bookshelf
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.bookshelf.BookshelfName
import fr.amory.libris.library.domain.bookshelf.Membership
import fr.amory.libris.library.domain.bookshelf.MembershipRole.OWNER
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.fixture.BookshelvesInMemory
import fr.amory.libris.library.fixture.CatalogueEditionsAnswering
import fr.amory.libris.library.fixture.CopiesInMemory
import fr.amory.libris.library.fixture.bookshelfOf
import fr.amory.libris.library.fixture.copyOn
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import java.time.Instant

class ListLatestEditionsTest {
  private val bookshelves = BookshelvesInMemory()
  private val copies = CopiesInMemory()
  private val editions = EditionsInMemory().also { repository ->
    listOf(ROMANCE_DAWN, BAGGY).forEach { repository.insert(it) }
  }
  private val seriesRepository = SeriesInMemory().also { it.findOrInsert(ONE_PIECE) }

  @Test
  fun `an edition on the reader's bookshelf is answered with its series and the reader's copy`() {
    // Given
    val leasBookshelf = bookshelfOf("Bibliothèque de Léa", Membership(LEA, OWNER))
    val leasCopy = copyOn(leasBookshelf, ROMANCE_DAWN.id).also { copies.insert(it) }
    val listLatestEditions = listing(listOf(ROMANCE_DAWN.id))

    // When
    val latest = listLatestEditions(LEA)

    // Then
    latest shouldBe listOf(
      HeldEdition(
        ROMANCE_DAWN,
        SeriesEntry("One piece", 1),
        listOf(CopyOnBookshelf(leasCopy.id, ReaderBookshelf(leasBookshelf.id, "Bibliothèque de Léa", OWNER))),
      ),
    )
  }

  @Test
  fun `the editions are answered in the order the port answers them`() {
    // Given
    val leasBookshelf = bookshelfOf("Bibliothèque de Léa", Membership(LEA, OWNER))
    copies.insert(copyOn(leasBookshelf, ROMANCE_DAWN.id))
    copies.insert(copyOn(leasBookshelf, BAGGY.id).copy(addedAt = ADDED_AT))
    val listLatestEditions = listing(listOf(ROMANCE_DAWN.id, BAGGY.id))

    // When
    val latest = listLatestEditions(LEA)

    // Then
    latest.map { it.edition } shouldBe listOf(ROMANCE_DAWN, BAGGY)
  }

  @Test
  fun `the latest ask the port for ten editions of the reader`() {
    // Given
    val catalogueEditions = CatalogueEditionsAnswering()
    val listLatestEditions = ListLatestEditions(catalogueEditions, bookshelves, copies, editions, seriesRepository)

    // When
    listLatestEditions(LEA)

    // Then
    catalogueEditions.latestAsked shouldBe listOf(LEA to 10)
  }

  private fun bookshelfOf(name: String, vararg memberships: Membership): Bookshelf =
    bookshelfOf(BookshelfId.new(), BookshelfName(name), memberships.toList()).also { bookshelves.insert(it) }

  private fun listing(latest: List<EditionId>): ListLatestEditions =
    ListLatestEditions(CatalogueEditionsAnswering(latest = latest), bookshelves, copies, editions, seriesRepository)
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

private val BAGGY = ROMANCE_DAWN.copy(
  id = EditionId.new(),
  title = "Aux prises avec Baggy et ses hommes",
  seriesVolume = SeriesVolume(ONE_PIECE.id, 2),
)

private val LEA = ReaderId.new()

private val ADDED_AT = Instant.parse("2026-12-13T09:30:00Z")
