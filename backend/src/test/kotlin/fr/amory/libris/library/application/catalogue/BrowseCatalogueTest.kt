package fr.amory.libris.library.application.catalogue

import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind.BD
import fr.amory.libris.bibliography.domain.Kind.BOOK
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
import fr.amory.libris.library.domain.bookshelf.Bookshelf
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.bookshelf.BookshelfName
import fr.amory.libris.library.domain.bookshelf.Membership
import fr.amory.libris.library.domain.bookshelf.MembershipRole.OWNER
import fr.amory.libris.library.domain.bookshelf.MembershipRole.VIEWER
import fr.amory.libris.library.domain.copy.CatalogueFilter
import fr.amory.libris.library.domain.copy.CatalogueQuery
import fr.amory.libris.library.domain.copy.Copy
import fr.amory.libris.library.domain.copy.EditionIdPage
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.tag.TagName
import fr.amory.libris.library.fixture.BookshelvesInMemory
import fr.amory.libris.library.fixture.CatalogueEditionsAnswering
import fr.amory.libris.library.fixture.CopiesInMemory
import fr.amory.libris.library.fixture.PageAsked
import fr.amory.libris.library.fixture.SearchAsked
import fr.amory.libris.library.fixture.bookshelfOf
import fr.amory.libris.library.fixture.copyOn
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test

class BrowseCatalogueTest {
  private val lea = ReaderId.new()
  private val tom = ReaderId.new()
  private val bookshelves = BookshelvesInMemory()
  private val copies = CopiesInMemory()
  private val editions = EditionsInMemory().also {
    it.insert(CIGARES)
    it.insert(PIERRE)
  }
  private val seriesRepository = SeriesInMemory().also { it.findOrInsert(TINTIN) }

  @Test
  fun `the catalogue answers the port's editions in its order, with the reader's copies and its next`() {
    // Given
    val leasBookshelf = bookshelfOf("Bibliothèque de Léa", Membership(lea, OWNER))
    val salon = bookshelfOf("Salon", Membership(tom, OWNER), Membership(lea, VIEWER))
    val pierreOnLeasBookshelf = copyOf(PIERRE, leasBookshelf)
    val cigaresOnLeasBookshelf = copyOf(CIGARES, leasBookshelf)
    val cigaresInTheSalon = copyOf(CIGARES, salon)
    val next = EditionId.new()
    val browseCatalogue = browsing(EditionIdPage(listOf(CIGARES.id, PIERRE.id), next))

    // When
    val page = browseCatalogue(lea, null, null, null, null)

    // Then
    page shouldBe CataloguePage(
      listOf(
        HeldEdition(
          CIGARES,
          SeriesEntry("Tintin", 1),
          listOf(
            CopyOnBookshelf(cigaresOnLeasBookshelf.id, ReaderBookshelf(leasBookshelf.id, "Bibliothèque de Léa", OWNER)),
            CopyOnBookshelf(cigaresInTheSalon.id, ReaderBookshelf(salon.id, "Salon", VIEWER)),
          ),
        ),
        HeldEdition(
          PIERRE,
          null,
          listOf(
            CopyOnBookshelf(pierreOnLeasBookshelf.id, ReaderBookshelf(leasBookshelf.id, "Bibliothèque de Léa", OWNER)),
          ),
        ),
      ),
      next,
      near = false,
    )
  }

  @Test
  fun `the catalogue holds the reader's copies, none of another's`() {
    // Given
    val leasBookshelf = bookshelfOf("Bibliothèque de Léa", Membership(lea, OWNER))
    val tomsBookshelf = bookshelfOf("Bibliothèque de Tom", Membership(tom, OWNER))
    val leasCopy = copyOf(CIGARES, leasBookshelf)
    copyOf(CIGARES, tomsBookshelf)
    val browseCatalogue = browsing(EditionIdPage(listOf(CIGARES.id), null))

    // When
    val page = browseCatalogue(lea, null, null, null, null)

    // Then
    page shouldBe CataloguePage(
      listOf(
        HeldEdition(
          CIGARES,
          SeriesEntry("Tintin", 1),
          listOf(CopyOnBookshelf(leasCopy.id, ReaderBookshelf(leasBookshelf.id, "Bibliothèque de Léa", OWNER))),
        ),
      ),
      null,
      near = false,
    )
  }

  @Test
  fun `an edition whose copies of the reader's left after the page was read is not on the page`() {
    // Given
    val leasBookshelf = bookshelfOf("Bibliothèque de Léa", Membership(lea, OWNER))
    val pierreOnLeasBookshelf = copyOf(PIERRE, leasBookshelf)
    val next = EditionId.new()
    val browseCatalogue = browsing(EditionIdPage(listOf(CIGARES.id, PIERRE.id), next))

    // When
    val page = browseCatalogue(lea, null, null, null, null)

    // Then
    page shouldBe CataloguePage(
      listOf(
        HeldEdition(
          PIERRE,
          null,
          listOf(
            CopyOnBookshelf(pierreOnLeasBookshelf.id, ReaderBookshelf(leasBookshelf.id, "Bibliothèque de Léa", OWNER)),
          ),
        ),
      ),
      next,
      near = false,
    )
  }

  @Test
  fun `the catalogue asks the port for fifty editions of the reader after the one given`() {
    // Given
    val after = EditionId.new()
    val catalogueEditions = CatalogueEditionsAnswering(EditionIdPage(emptyList(), null))
    val browseCatalogue = BrowseCatalogue(catalogueEditions, bookshelves, copies, editions, seriesRepository)

    // When
    browseCatalogue(lea, null, null, null, after)

    // Then
    catalogueEditions.asked shouldBe listOf(PageAsked(lea, after, 50, CatalogueFilter()))
  }

  @Test
  fun `a search asks the port for fifty editions of the reader after the one given, found by its query`() {
    // Given
    val after = EditionId.new()
    val query = CatalogueQuery("9782012101340")
    val catalogueEditions = CatalogueEditionsAnswering(EditionIdPage(emptyList(), null))
    val browseCatalogue = BrowseCatalogue(catalogueEditions, bookshelves, copies, editions, seriesRepository)

    // When
    browseCatalogue(lea, query, null, null, after)

    // Then
    catalogueEditions.searched shouldBe listOf(SearchAsked(lea, query, after, 50, CatalogueFilter()))
    catalogueEditions.asked shouldBe emptyList()
  }

  @Test
  fun `a tag asks the port for fifty editions of the reader after the one given, carrying the tag`() {
    // Given
    val after = EditionId.new()
    val catalogueEditions = CatalogueEditionsAnswering(EditionIdPage(emptyList(), null))
    val browseCatalogue = BrowseCatalogue(catalogueEditions, bookshelves, copies, editions, seriesRepository)

    // When
    browseCatalogue(lea, null, TagName("manga"), null, after)

    // Then
    catalogueEditions.asked shouldBe listOf(PageAsked(lea, after, 50, CatalogueFilter(TagName("manga"))))
    catalogueEditions.searched shouldBe emptyList()
  }

  @Test
  fun `a search among a tag asks the port for fifty editions of the reader after the one given, carrying the tag`() {
    // Given
    val after = EditionId.new()
    val query = CatalogueQuery("one piece")
    val catalogueEditions = CatalogueEditionsAnswering(EditionIdPage(emptyList(), null))
    val browseCatalogue = BrowseCatalogue(catalogueEditions, bookshelves, copies, editions, seriesRepository)

    // When
    browseCatalogue(lea, query, TagName("manga"), null, after)

    // Then
    catalogueEditions.searched shouldBe listOf(SearchAsked(lea, query, after, 50, CatalogueFilter(TagName("manga"))))
    catalogueEditions.asked shouldBe emptyList()
  }

  @Test
  fun `a bookshelf asks the port for fifty editions of the reader after the one given, with a copy on it`() {
    // Given
    val after = EditionId.new()
    val bookshelfId = BookshelfId.new()
    val catalogueEditions = CatalogueEditionsAnswering(EditionIdPage(emptyList(), null))
    val browseCatalogue = BrowseCatalogue(catalogueEditions, bookshelves, copies, editions, seriesRepository)

    // When
    browseCatalogue(lea, null, null, bookshelfId, after)

    // Then
    catalogueEditions.asked shouldBe listOf(PageAsked(lea, after, 50, CatalogueFilter(bookshelfId = bookshelfId)))
    catalogueEditions.searched shouldBe emptyList()
  }

  @Test
  fun `a tag and a bookshelf ask the port for the editions of both`() {
    // Given
    val after = EditionId.new()
    val bookshelfId = BookshelfId.new()
    val filter = CatalogueFilter(TagName("manga"), bookshelfId)
    val catalogueEditions = CatalogueEditionsAnswering(EditionIdPage(emptyList(), null))
    val browseCatalogue = BrowseCatalogue(catalogueEditions, bookshelves, copies, editions, seriesRepository)

    // When
    browseCatalogue(lea, null, TagName("manga"), bookshelfId, after)

    // Then
    catalogueEditions.asked shouldBe listOf(PageAsked(lea, after, 50, filter))
    catalogueEditions.searched shouldBe emptyList()
  }

  @Test
  fun `a search with a tag and a bookshelf asks the port to search the editions of both`() {
    // Given
    val after = EditionId.new()
    val query = CatalogueQuery("one piece")
    val bookshelfId = BookshelfId.new()
    val filter = CatalogueFilter(TagName("manga"), bookshelfId)
    val catalogueEditions = CatalogueEditionsAnswering(EditionIdPage(emptyList(), null))
    val browseCatalogue = BrowseCatalogue(catalogueEditions, bookshelves, copies, editions, seriesRepository)

    // When
    browseCatalogue(lea, query, TagName("manga"), bookshelfId, after)

    // Then
    catalogueEditions.searched shouldBe listOf(SearchAsked(lea, query, after, 50, filter))
    catalogueEditions.asked shouldBe emptyList()
  }

  private fun browsing(answer: EditionIdPage): BrowseCatalogue =
    BrowseCatalogue(CatalogueEditionsAnswering(answer), bookshelves, copies, editions, seriesRepository)

  private fun bookshelfOf(name: String, vararg memberships: Membership): Bookshelf =
    bookshelfOf(BookshelfId.new(), BookshelfName(name), memberships.toList()).also { bookshelves.insert(it) }

  private fun copyOf(edition: Edition, bookshelf: Bookshelf): Copy =
    copyOn(bookshelf, edition.id).also { copies.insert(it) }
}

private val TINTIN = Series(SeriesId.new(), "Tintin", BD)

private val CIGARES = Edition(
  id = EditionId.new(),
  isbn = null,
  kind = BD,
  title = "Les cigares du pharaon",
  subtitle = null,
  contributions = Contributions.of(emptyList()),
  seriesVolume = SeriesVolume(TINTIN.id, 1),
  collection = null,
  publisher = null,
  publicationYear = null,
  language = null,
  pageCount = null,
  summary = null,
  coverName = null,
)

private val PIERRE = CIGARES.copy(
  id = EditionId.new(),
  kind = BOOK,
  title = "Pierre et le loup",
  seriesVolume = null,
)
