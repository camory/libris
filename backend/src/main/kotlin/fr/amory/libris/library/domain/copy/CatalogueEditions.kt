package fr.amory.libris.library.domain.copy

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.reader.ReaderId

interface CatalogueEditions {
  fun findPage(
    readerId: ReaderId,
    after: EditionId?,
    size: Int,
    filter: CatalogueFilter = CatalogueFilter()): EditionIdPage

  fun findPage(
    readerId: ReaderId,
    query: CatalogueQuery,
    after: EditionId?,
    size: Int,
    filter: CatalogueFilter = CatalogueFilter()): EditionIdPage

  fun findFirstOfEachSeries(readerId: ReaderId, bookshelfId: BookshelfId? = null): Set<EditionId>

  fun findLatest(readerId: ReaderId, size: Int): List<EditionId>
}
