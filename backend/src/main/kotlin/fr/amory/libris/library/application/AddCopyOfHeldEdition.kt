package fr.amory.libris.library.application

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.application.AddCopyResult.NoSuchEdition
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.reader.ReaderId
import org.springframework.stereotype.Service

@Service
class AddCopyOfHeldEdition {
  @Suppress("UnusedParameter")
  operator fun invoke(readerId: ReaderId, bookshelfId: BookshelfId, editionId: EditionId): AddCopyResult =
    NoSuchEdition
}
