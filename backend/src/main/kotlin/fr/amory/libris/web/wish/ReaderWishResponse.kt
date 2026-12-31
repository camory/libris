package fr.amory.libris.web.wish

import fr.amory.libris.library.application.wish.ReaderWish
import fr.amory.libris.web.reader.ReaderResponse
import java.time.Instant

data class ReaderWishResponse(
  val wishedAt: Instant,
  val reader: ReaderResponse) {
  companion object {
    fun from(readerWish: ReaderWish): ReaderWishResponse =
      ReaderWishResponse(
        wishedAt = readerWish.wishedAt,
        reader = ReaderResponse(readerWish.readerId.value.toString(), readerWish.displayName),
      )
  }
}
