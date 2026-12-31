package fr.amory.libris.library.application

import fr.amory.libris.library.domain.bookshelf.BookshelfRepository
import fr.amory.libris.library.domain.reader.Reader
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.reader.ReaderRepository

internal fun readersSharingWith(
  bookshelves: BookshelfRepository,
  readers: ReaderRepository,
  readerId: ReaderId): List<Reader> =
  readers.findByIds(
    bookshelves
      .findByMember(readerId)
      .flatMap { it.memberships }
      .map { it.readerId }
      .filter { it != readerId },
  )
