package fr.amory.libris.library.domain.reading

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.reader.ReaderId
import java.time.Instant

data class Reading(
  val id: ReadingId,
  val readerId: ReaderId,
  val editionId: EditionId,
  val state: ReadingState?,
  val rating: Rating?,
  val createdAt: Instant) {
  init {
    require(state != null || rating != null) { "a reading holds a state or a rating" }
  }
}
