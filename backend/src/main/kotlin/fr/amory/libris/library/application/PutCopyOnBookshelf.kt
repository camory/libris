package fr.amory.libris.library.application

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.application.AddCopyResult.Added
import fr.amory.libris.library.application.wish.TakeBackWish
import fr.amory.libris.library.domain.bookshelf.Bookshelf
import fr.amory.libris.library.domain.bookshelf.MembershipRole.OWNER
import fr.amory.libris.library.domain.copy.Copy
import fr.amory.libris.library.domain.copy.CopyId
import fr.amory.libris.library.domain.copy.CopyRepository
import fr.amory.libris.library.domain.reader.ReaderId
import org.springframework.stereotype.Service
import java.time.Clock

@Service
class PutCopyOnBookshelf(
  private val copies: CopyRepository,
  private val takeBackWish: TakeBackWish,
  private val readersViewOf: ReadersViewOf,
  private val clock: Clock) {
  operator fun invoke(readerId: ReaderId, bookshelf: Bookshelf, editionId: EditionId): Added {
    val copy = Copy(CopyId.new(), editionId, bookshelf.id, readerId, clock.instant())
    copies.insert(copy)
    takeBackWish(readerId, editionId)
    val copyOnBookshelf = CopyOnBookshelf(copy.id, ReaderBookshelf(bookshelf.id, bookshelf.name.value, OWNER))
    return Added(copyOnBookshelf, editionId, readersViewOf(readerId, editionId, listOf(copyOnBookshelf)))
  }
}
