package fr.amory.libris.library.domain.copy

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.tag.TagName

interface CatalogueEditions {
  fun findPage(readerId: ReaderId, after: EditionId?, size: Int): EditionIdPage

  fun findPage(readerId: ReaderId, tag: TagName, after: EditionId?, size: Int): EditionIdPage

  fun findPage(readerId: ReaderId, query: CatalogueQuery, after: EditionId?, size: Int): EditionIdPage

  fun findPage(readerId: ReaderId, tag: TagName, query: CatalogueQuery, after: EditionId?, size: Int): EditionIdPage

  fun findPage(readerId: ReaderId, bookshelfId: BookshelfId, after: EditionId?, size: Int): EditionIdPage

  fun findFirstOfEachSeries(readerId: ReaderId): Set<EditionId>

  fun findLatest(readerId: ReaderId, size: Int): List<EditionId>
}
