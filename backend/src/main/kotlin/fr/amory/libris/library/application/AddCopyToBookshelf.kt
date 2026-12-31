package fr.amory.libris.library.application

import fr.amory.libris.bibliography.application.edition.HoldEdition
import fr.amory.libris.bibliography.application.edition.NewEdition
import fr.amory.libris.library.application.AddCopyResult.NoSuchBookshelf
import fr.amory.libris.library.application.AddCopyResult.NotAnOwner
import fr.amory.libris.library.domain.bookshelf.Bookshelf
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.bookshelf.BookshelfRepository
import fr.amory.libris.library.domain.reader.ReaderId
import org.springframework.stereotype.Service
import org.springframework.transaction.support.TransactionOperations

@Service
class AddCopyToBookshelf(
  private val holdEdition: HoldEdition,
  private val bookshelves: BookshelfRepository,
  private val putCopyOnBookshelf: PutCopyOnBookshelf,
  private val transactions: TransactionOperations) {
  operator fun invoke(readerId: ReaderId, bookshelfId: BookshelfId, newEdition: NewEdition): AddCopyResult {
    val bookshelf = bookshelves.findById(bookshelfId)?.takeIf { it.hasMember(readerId) }
    return when {
      bookshelf == null              -> NoSuchBookshelf
      !bookshelf.isOwnedBy(readerId) -> NotAnOwner
      else                           -> added(readerId, bookshelf, newEdition)
    }
  }

  private fun added(readerId: ReaderId, bookshelf: Bookshelf, newEdition: NewEdition): AddCopyResult =
    transactions.execute { putCopyOnBookshelf(readerId, bookshelf, holdEdition(newEdition).id) }
}
