package fr.amory.libris.library.fixture

import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.wish.Wish
import fr.amory.libris.library.domain.wish.WishRepository

class WishesInMemory : WishRepository {
  private val wishes = mutableListOf<Wish>()

  val stored: List<Wish> get() = wishes.toList()

  override fun insert(wish: Wish) {
    wishes += wish
  }

  override fun findOrInsert(wish: Wish): Wish =
    wishes.find { it.readerId == wish.readerId && it.editionId == wish.editionId } ?: wish.also { wishes += it }

  override fun findByReader(readerId: ReaderId): List<Wish> =
    wishes.filter { it.readerId == readerId }
}
