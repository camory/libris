package fr.amory.libris.library.application.catalogue

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.domain.edition.EditionRepository
import fr.amory.libris.bibliography.domain.series.SeriesRepository
import fr.amory.libris.library.application.readersBookshelvesOf
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.bookshelf.BookshelfRepository
import fr.amory.libris.library.domain.copy.CatalogueEditions
import fr.amory.libris.library.domain.copy.CatalogueFilter
import fr.amory.libris.library.domain.copy.CatalogueQuery
import fr.amory.libris.library.domain.copy.CopyRepository
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.tag.TagName
import org.springframework.stereotype.Service

private const val PAGE_SIZE = 50

@Service
class BrowseCatalogue(
  private val catalogueEditions: CatalogueEditions,
  private val bookshelves: BookshelfRepository,
  private val copies: CopyRepository,
  private val editions: EditionRepository,
  private val seriesRepository: SeriesRepository) {
  operator fun invoke(
    readerId: ReaderId,
    query: CatalogueQuery?,
    tag: TagName?,
    bookshelfId: BookshelfId?,
    after: EditionId?): CataloguePage {
    val onBookshelf = CatalogueFilter(bookshelfId = bookshelfId)
    val page = when {
      tag != null && query != null -> catalogueEditions.findPage(readerId, tag, query, after, PAGE_SIZE)
      tag != null                  -> catalogueEditions.findPage(readerId, after, PAGE_SIZE, CatalogueFilter(tag))
      query != null                -> catalogueEditions.findPage(readerId, query, after, PAGE_SIZE)
      else                         -> catalogueEditions.findPage(readerId, after, PAGE_SIZE, onBookshelf)
    }
    return CataloguePage(
      heldEditionsOf(editions, seriesRepository, copies, readersBookshelvesOf(bookshelves, readerId), page.editionIds),
      page.next,
      page.near,
    )
  }
}
