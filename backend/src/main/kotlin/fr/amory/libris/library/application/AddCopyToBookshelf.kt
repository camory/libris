package fr.amory.libris.library.application

import fr.amory.libris.bibliography.application.edition.HoldEdition
import fr.amory.libris.bibliography.application.edition.NewEdition
import fr.amory.libris.library.application.AddCopyResult.Added
import fr.amory.libris.library.application.AddCopyResult.NoSuchBookshelf
import fr.amory.libris.library.application.AddCopyResult.NotAnOwner
import fr.amory.libris.library.application.wish.TakeBackWish
import fr.amory.libris.library.domain.bookshelf.Bookshelf
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.bookshelf.BookshelfRepository
import fr.amory.libris.library.domain.bookshelf.MembershipRole.OWNER
import fr.amory.libris.library.domain.copy.Copy
import fr.amory.libris.library.domain.copy.CopyId
import fr.amory.libris.library.domain.copy.CopyRepository
import fr.amory.libris.library.domain.reader.ReaderId
import org.springframework.stereotype.Service
import org.springframework.transaction.support.TransactionOperations
import java.time.Clock

@Service
@Suppress("LongParameterList")
class AddCopyToBookshelf(
  private val holdEdition: HoldEdition,
  private val copies: CopyRepository,
  private val bookshelves: BookshelfRepository,
  private val takeBackWish: TakeBackWish,
  private val readersViewOf: ReadersViewOf,
  private val transactions: TransactionOperations,
  private val clock: Clock) {
  operator fun invoke(readerId: ReaderId, bookshelfId: BookshelfId, newEdition: NewEdition): AddCopyResult {
    val bookshelf = bookshelves.findById(bookshelfId)?.takeIf { it.hasMember(readerId) }
    return when {
      bookshelf == null              -> NoSuchBookshelf
      !bookshelf.isOwnedBy(readerId) -> NotAnOwner
      else                           -> added(readerId, bookshelf, newEdition)
    }
  }

  private fun added(readerId: ReaderId, bookshelf: Bookshelf, newEdition: NewEdition): AddCopyResult {
    val copy = transactions.execute {
      val edition = holdEdition(newEdition)
      takeBackWish(readerId, edition.id)
      Copy(CopyId.new(), edition.id, bookshelf.id, readerId, clock.instant()).also { copies.insert(it) }
    }
    val copyOnBookshelf = CopyOnBookshelf(copy.id, ReaderBookshelf(bookshelf.id, bookshelf.name.value, OWNER))
    return Added(copyOnBookshelf, copy.editionId, readersViewOf(readerId, copy.editionId, listOf(copyOnBookshelf)))
  }
}
