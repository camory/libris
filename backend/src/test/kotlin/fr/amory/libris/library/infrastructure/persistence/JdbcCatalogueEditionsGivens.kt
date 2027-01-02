package fr.amory.libris.library.infrastructure.persistence

import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Isbn
import fr.amory.libris.bibliography.domain.Kind.BD
import fr.amory.libris.bibliography.domain.edition.Edition
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.domain.series.Series
import fr.amory.libris.bibliography.domain.series.SeriesId
import fr.amory.libris.bibliography.domain.series.SeriesVolume
import fr.amory.libris.bibliography.infrastructure.persistence.JdbcEditionRepository
import fr.amory.libris.bibliography.infrastructure.persistence.JdbcSeriesRepository
import fr.amory.libris.fixture.MutableClock
import fr.amory.libris.library.domain.bookshelf.Bookshelf
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.bookshelf.BookshelfName
import fr.amory.libris.library.domain.bookshelf.Membership
import fr.amory.libris.library.domain.bookshelf.MembershipRole.OWNER
import fr.amory.libris.library.domain.reader.Reader
import fr.amory.libris.library.domain.tag.ReaderTags
import fr.amory.libris.library.domain.tag.ReaderTagsId
import fr.amory.libris.library.domain.tag.TagName
import fr.amory.libris.library.domain.tag.TagNames
import fr.amory.libris.library.fixture.bookshelfOf
import fr.amory.libris.library.fixture.bookshelfOwnedBy
import fr.amory.libris.library.fixture.copyOn
import fr.amory.libris.library.fixture.readerNamed
import io.kotest.matchers.nulls.shouldNotBeNull
import org.junit.jupiter.api.BeforeEach
import java.time.Instant

@Suppress("LongParameterList")
open class JdbcCatalogueEditionsGivens(
  protected val catalogueEditions: JdbcCatalogueEditions,
  private val copies: JdbcCopyRepository,
  protected val editions: JdbcEditionRepository,
  protected val seriesRepository: JdbcSeriesRepository,
  protected val bookshelves: JdbcBookshelfRepository,
  private val readers: JdbcReaderRepository,
  private val readerTagsRepository: JdbcReaderTagsRepository) {
  protected val lea = readerNamed("lea", "Léa")
  protected val tom = readerNamed("tom", "Tom")
  protected val leasBookshelf = bookshelfOwnedBy(lea)
  protected val tomsBookshelf = bookshelfOwnedBy(tom)

  @BeforeEach
  fun insertLeaAndTom() {
    listOf(lea, tom).forEach(readers::insert)
    listOf(leasBookshelf, tomsBookshelf).forEach(bookshelves::insert)
  }

  protected fun heldOn(bookshelf: Bookshelf, edition: Edition, addedAt: Instant = MutableClock().instant()): Edition {
    copies.insert(copyOn(bookshelf, edition.id).copy(addedAt = addedAt))
    return edition
  }

  protected fun edition(
    title: String,
    seriesName: String? = null,
    volumeNumber: Int? = null,
    id: EditionId = EditionId.new(),
    isbn: Isbn? = null): Edition =
    stored(
      editionTitled(title).copy(
        id = id,
        isbn = isbn,
        seriesVolume = seriesName?.let {
          SeriesVolume(seriesRepository.findOrInsert(Series(SeriesId.new(), it, BD)).id, volumeNumber)
        },
      ),
    )

  protected fun stored(edition: Edition): Edition =
    edition.also(editions::insert)

  protected fun editionTitled(title: String): Edition =
    Edition(
      id = EditionId.new(),
      isbn = null,
      kind = BD,
      title = title,
      subtitle = null,
      contributions = Contributions.of(emptyList()),
      seriesVolume = null,
      collection = null,
      publisher = null,
      publicationYear = null,
      language = null,
      pageCount = null,
      summary = null,
      coverName = null,
    )

  protected fun romansHeldOn(bookshelf: Bookshelf, numbers: IntRange): Map<Int, Edition> =
    numbers.reversed().associateWith { heldOn(bookshelf, roman(it)) }

  protected fun roman(number: Int, id: EditionId = EditionId.new()): Edition =
    edition("Roman %02d".format(number), id = id)

  protected fun leasSalon(): Bookshelf =
    bookshelfOf(BookshelfId.new(), BookshelfName("Salon"), listOf(Membership(lea.id, OWNER)))
      .also(bookshelves::insert)

  protected fun taggedBy(reader: Reader, edition: Edition, name: String) {
    val names = TagNames.of(listOf(TagName(name))).shouldNotBeNull()
    readerTagsRepository.insert(ReaderTags(ReaderTagsId.new(), reader.id, edition.id, names, CREATED_AT))
  }

  protected companion object {
    const val PAGE_SIZE = 50
  }
}

private val CREATED_AT = Instant.parse("2026-12-10T09:30:00Z")
