package fr.amory.libris.library.application

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.bookshelf.BookshelfRepository
import fr.amory.libris.library.domain.copy.CopyRepository
import fr.amory.libris.library.domain.reader.ReaderId

internal fun readersCopiesOf(
  bookshelves: BookshelfRepository,
  copies: CopyRepository,
  readerId: ReaderId,
  editionId: EditionId): List<CopyOnBookshelf> {
  val readersBookshelves = readersBookshelvesOf(bookshelves, readerId)
  return copies
    .findByEditionId(editionId)
    .filter { it.bookshelfId in readersBookshelves }
    .map { CopyOnBookshelf(it.id, readersBookshelves.getValue(it.bookshelfId)) }
}
