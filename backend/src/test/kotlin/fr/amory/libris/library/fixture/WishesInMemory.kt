package fr.amory.libris.library.fixture

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.wish.Wish
import fr.amory.libris.library.domain.wish.WishId
import fr.amory.libris.library.domain.wish.WishRepository

class WishesInMemory : WishRepository {
  private val wishes = mutableListOf<Wish>()

  val stored: List<Wish> get() = wishes.toList()

  override fun findOrInsert(wish: Wish): Wish =
    findByReaderAndEdition(wish.readerId, wish.editionId) ?: wish.also { wishes += it }

  override fun findByReaderAndEdition(readerId: ReaderId, editionId: EditionId): Wish? =
    wishes.find { it.readerId == readerId && it.editionId == editionId }

  override fun findByReader(readerId: ReaderId): List<Wish> =
    wishes.filter { it.readerId == readerId }

  override fun findByReaderIds(readerIds: List<ReaderId>): List<Wish> =
    wishes.filter { it.readerId in readerIds }

  override fun findByEditionId(editionId: EditionId): List<Wish> =
    wishes.filter { it.editionId == editionId }

  override fun delete(id: WishId) {
    wishes.removeIf { it.id == id }
  }
}
