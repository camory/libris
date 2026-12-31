package fr.amory.libris.library.application.wish

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.application.wish.WishEditionResult.Wished
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.wish.Wish
import fr.amory.libris.library.domain.wish.WishId
import fr.amory.libris.library.domain.wish.WishRepository
import org.springframework.stereotype.Service
import java.time.Clock

@Service
class WishEdition(
  private val wishes: WishRepository,
  private val clock: Clock) {
  operator fun invoke(readerId: ReaderId, editionId: EditionId): WishEditionResult =
    Wished(Wish(WishId.new(), readerId, editionId, clock.instant()).also { wishes.insert(it) })
}
