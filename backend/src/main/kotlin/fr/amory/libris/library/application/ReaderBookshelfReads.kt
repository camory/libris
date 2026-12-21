package fr.amory.libris.library.application

import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.bookshelf.BookshelfRepository
import fr.amory.libris.library.domain.reader.ReaderId

internal fun readersBookshelvesOf(
  bookshelves: BookshelfRepository,
  readerId: ReaderId): Map<BookshelfId, ReaderBookshelf> =
  bookshelves
    .findByMember(readerId)
    .mapNotNull { ReaderBookshelf.of(it, readerId) }
    .associateBy { it.id }
