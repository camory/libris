package fr.amory.libris.library.application.lookup

import fr.amory.libris.bibliography.application.lookup.EditionLookupResult.Held
import fr.amory.libris.bibliography.application.lookup.LookupEditionByIsbn
import fr.amory.libris.bibliography.domain.Isbn
import fr.amory.libris.library.application.ReadersView
import fr.amory.libris.library.application.ReadersViewOf
import fr.amory.libris.library.application.readersCopiesOf
import fr.amory.libris.library.domain.bookshelf.BookshelfRepository
import fr.amory.libris.library.domain.copy.CopyRepository
import fr.amory.libris.library.domain.reader.ReaderId
import org.springframework.stereotype.Service

@Service
class LookupIsbnForReader(
  private val lookupEditionByIsbn: LookupEditionByIsbn,
  private val copies: CopyRepository,
  private val bookshelves: BookshelfRepository,
  private val readersViewOf: ReadersViewOf) {
  operator fun invoke(readerId: ReaderId, isbn: Isbn): IsbnLookup {
    val answer = lookupEditionByIsbn(isbn)
    if (answer !is Held) {
      return IsbnLookup(answer, emptyList(), ReadersView(null, emptyList(), emptyList(), null, emptyList()))
    }
    val editionId = answer.heldPreview.id
    val readersCopies = readersCopiesOf(bookshelves, copies, readerId, editionId)
    return IsbnLookup(answer, readersCopies, readersViewOf(readerId, editionId, readersCopies))
  }
}
