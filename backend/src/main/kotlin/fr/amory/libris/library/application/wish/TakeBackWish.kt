package fr.amory.libris.library.application.wish

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.reader.ReaderId
import org.springframework.stereotype.Service

@Service
class TakeBackWish {
  @Suppress("UnusedParameter")
  operator fun invoke(readerId: ReaderId, editionId: EditionId): Unit =
    Unit
}
