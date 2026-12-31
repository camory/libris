package fr.amory.libris.library.domain.wish

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.reader.ReaderId
import java.time.Instant

data class Wish(
  val id: WishId,
  val readerId: ReaderId,
  val editionId: EditionId,
  val wishedAt: Instant)
