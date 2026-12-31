package fr.amory.libris.library.domain.wish

import fr.amory.libris.library.domain.reader.ReaderId

interface WishRepository {
  fun insert(wish: Wish)

  fun findOrInsert(wish: Wish): Wish

  fun findByReader(readerId: ReaderId): List<Wish>
}
