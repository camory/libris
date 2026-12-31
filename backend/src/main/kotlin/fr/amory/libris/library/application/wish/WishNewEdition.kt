package fr.amory.libris.library.application.wish

import fr.amory.libris.bibliography.application.edition.HoldEdition
import fr.amory.libris.bibliography.application.edition.NewEdition
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.application.ReadersView
import fr.amory.libris.library.application.ReadersViewOf
import fr.amory.libris.library.application.readersCopiesOf
import fr.amory.libris.library.domain.bookshelf.BookshelfRepository
import fr.amory.libris.library.domain.copy.CopyRepository
import fr.amory.libris.library.domain.reader.ReaderId
import org.springframework.stereotype.Service

@Service
class WishNewEdition(
  private val holdEdition: HoldEdition,
  private val copies: CopyRepository,
  private val bookshelves: BookshelfRepository,
  private val readersViewOf: ReadersViewOf) {
  operator fun invoke(readerId: ReaderId, newEdition: NewEdition): WishedEdition {
    val editionId = holdEdition(newEdition).id
    return WishedEdition(editionId, viewOf(readerId, editionId))
  }

  private fun viewOf(readerId: ReaderId, editionId: EditionId): ReadersView =
    if (readersCopiesOf(bookshelves, copies, readerId, editionId).isEmpty()) {
      ReadersView(null, emptyList(), emptyList(), null)
    } else {
      readersViewOf(readerId, editionId)
    }
}
