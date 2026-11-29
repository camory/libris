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
  val createdAt: Instant,
  val stateSetAt: Instant) {
  init {
    require(holdsAny(state, rating)) { "a reading holds a state or a rating" }
  }

  fun setTo(state: ReadingState?, rating: Rating?, at: Instant): Reading =
    copy(state = state, rating = rating, stateSetAt = if (state == this.state) stateSetAt else at)

  companion object {
    fun holdsAny(state: ReadingState?, rating: Rating?): Boolean =
      state != null || rating != null
  }
}
