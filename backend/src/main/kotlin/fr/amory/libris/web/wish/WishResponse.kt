package fr.amory.libris.web.wish

import fr.amory.libris.library.domain.wish.Wish
import java.time.Instant

data class WishResponse(val wishedAt: Instant) {
  companion object {
    fun from(wish: Wish): WishResponse =
      WishResponse(wish.wishedAt)
  }
}
