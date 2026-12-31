package fr.amory.libris.library.application.wish

import fr.amory.libris.bibliography.application.edition.HoldEdition
import fr.amory.libris.bibliography.application.edition.NewEdition
import fr.amory.libris.library.application.ReadersViewOf
import fr.amory.libris.library.application.readersCopiesOf
import fr.amory.libris.library.application.wish.WishEditionResult.Wished
import fr.amory.libris.library.domain.bookshelf.BookshelfRepository
import fr.amory.libris.library.domain.copy.CopyRepository
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.wish.Wish
import org.springframework.stereotype.Service
import org.springframework.transaction.support.TransactionOperations

@Service
class WishNewEdition(
  private val holdEdition: HoldEdition,
  private val wishEdition: WishEdition,
  private val copies: CopyRepository,
  private val bookshelves: BookshelfRepository,
  private val readersViewOf: ReadersViewOf,
  private val transactions: TransactionOperations) {
  operator fun invoke(readerId: ReaderId, newEdition: NewEdition): WishedEdition {
    val editionId = transactions.execute { wished(readerId, newEdition) }.editionId
    val readersCopies = readersCopiesOf(bookshelves, copies, readerId, editionId)
    return WishedEdition(editionId, readersViewOf(readerId, editionId, readersCopies))
  }

  private fun wished(readerId: ReaderId, newEdition: NewEdition): Wish =
    checkNotNull(wishEdition(readerId, holdEdition(newEdition).id) as? Wished).wish
}
