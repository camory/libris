package fr.amory.libris.library.application.wish

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.wish.WishRepository
import org.springframework.stereotype.Service

@Service
class TakeBackWish(private val wishes: WishRepository) {
  operator fun invoke(readerId: ReaderId, editionId: EditionId) {
    wishes.findByReaderAndEdition(readerId, editionId)?.let { wishes.delete(it.id) }
  }
}
