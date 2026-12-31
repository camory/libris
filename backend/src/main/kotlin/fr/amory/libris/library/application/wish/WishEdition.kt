package fr.amory.libris.library.application.wish

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.domain.edition.EditionRepository
import fr.amory.libris.library.application.wish.WishEditionResult.NoSuchEdition
import fr.amory.libris.library.application.wish.WishEditionResult.Wished
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.wish.Wish
import fr.amory.libris.library.domain.wish.WishId
import fr.amory.libris.library.domain.wish.WishRepository
import org.springframework.stereotype.Service
import java.time.Clock

@Service
class WishEdition(
  private val editions: EditionRepository,
  private val wishes: WishRepository,
  private val clock: Clock) {
  operator fun invoke(readerId: ReaderId, editionId: EditionId): WishEditionResult {
    if (editions.findByIds(listOf(editionId)).isEmpty()) return NoSuchEdition
    return Wished(Wish(WishId.new(), readerId, editionId, clock.instant()).also { wishes.insert(it) })
  }
}
