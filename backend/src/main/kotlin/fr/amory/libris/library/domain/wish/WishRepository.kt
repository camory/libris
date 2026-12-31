package fr.amory.libris.library.domain.wish

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.reader.ReaderId

interface WishRepository {
  fun findOrInsert(wish: Wish): Wish

  fun findByReaderAndEdition(readerId: ReaderId, editionId: EditionId): Wish?

  fun findByReader(readerId: ReaderId): List<Wish>

  fun findByReaderIds(readerIds: List<ReaderId>): List<Wish>

  fun findByEditionId(editionId: EditionId): List<Wish>

  fun delete(id: WishId)
}
