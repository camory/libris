package fr.amory.libris.web.wish

import fr.amory.libris.web.reader.ReaderResponse
import java.time.Instant

data class ReaderWishResponse(
  val wishedAt: Instant,
  val reader: ReaderResponse)
