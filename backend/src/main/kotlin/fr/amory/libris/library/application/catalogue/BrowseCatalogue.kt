package fr.amory.libris.library.application.catalogue

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.domain.edition.EditionRepository
import fr.amory.libris.bibliography.domain.series.SeriesRepository
import fr.amory.libris.library.domain.bookshelf.BookshelfRepository
import fr.amory.libris.library.domain.copy.CatalogueEditions
import fr.amory.libris.library.domain.copy.CatalogueQuery
import fr.amory.libris.library.domain.copy.CopyRepository
import fr.amory.libris.library.domain.reader.ReaderId
import org.springframework.stereotype.Service

private const val PAGE_SIZE = 50

@Service
class BrowseCatalogue(
  private val catalogueEditions: CatalogueEditions,
  private val bookshelves: BookshelfRepository,
  private val copies: CopyRepository,
  private val editions: EditionRepository,
  private val seriesRepository: SeriesRepository) {
  operator fun invoke(readerId: ReaderId, query: CatalogueQuery?, after: EditionId?): CataloguePage {
    val page = query
      ?.let { catalogueEditions.findPage(readerId, it, after, PAGE_SIZE) }
      ?: catalogueEditions.findPage(readerId, after, PAGE_SIZE)
    return CataloguePage(
      heldEditionsOf(editions, seriesRepository, copies, readersBookshelvesOf(bookshelves, readerId), page.editionIds)
        .filter { it.copies.isNotEmpty() },
      page.next,
      page.near,
    )
  }
}
