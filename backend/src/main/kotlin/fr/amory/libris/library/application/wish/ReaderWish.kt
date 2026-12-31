package fr.amory.libris.library.application.wish

import fr.amory.libris.library.domain.reader.ReaderId
import java.time.Instant

data class ReaderWish(
  val readerId: ReaderId,
  val displayName: String,
  val wishedAt: Instant)
