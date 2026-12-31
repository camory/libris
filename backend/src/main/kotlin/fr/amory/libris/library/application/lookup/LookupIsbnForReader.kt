package fr.amory.libris.library.application.lookup

import fr.amory.libris.bibliography.application.lookup.EditionLookupResult
import fr.amory.libris.bibliography.application.lookup.EditionLookupResult.Held
import fr.amory.libris.bibliography.application.lookup.LookupEditionByIsbn
import fr.amory.libris.bibliography.domain.Isbn
import fr.amory.libris.library.application.CopyOnBookshelf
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
    val readersCopies = copiesVisibleTo(readerId, answer)
    if (answer !is Held || readersCopies.isEmpty()) return withoutCopy(answer)
    return IsbnLookup(answer, readersCopies, readersViewOf(readerId, answer.heldPreview.id, readersCopies))
  }

  private fun copiesVisibleTo(readerId: ReaderId, answer: EditionLookupResult): List<CopyOnBookshelf> =
    if (answer is Held) readersCopiesOf(bookshelves, copies, readerId, answer.heldPreview.id) else emptyList()

  private fun withoutCopy(answer: EditionLookupResult): IsbnLookup =
    IsbnLookup(answer, emptyList(), ReadersView(null, emptyList(), emptyList(), null))
}
