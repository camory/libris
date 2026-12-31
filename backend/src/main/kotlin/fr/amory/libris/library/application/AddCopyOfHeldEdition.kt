package fr.amory.libris.library.application

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.application.AddCopyResult.NoSuchBookshelf
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.bookshelf.BookshelfRepository
import fr.amory.libris.library.domain.reader.ReaderId
import org.springframework.stereotype.Service
import org.springframework.transaction.support.TransactionOperations

@Service
class AddCopyOfHeldEdition(
  private val bookshelves: BookshelfRepository,
  private val putCopyOnBookshelf: PutCopyOnBookshelf,
  private val transactions: TransactionOperations) {
  operator fun invoke(readerId: ReaderId, bookshelfId: BookshelfId, editionId: EditionId): AddCopyResult {
    val bookshelf = bookshelves.findById(bookshelfId) ?: return NoSuchBookshelf
    return transactions.execute { putCopyOnBookshelf(readerId, bookshelf, editionId) }
  }
}
