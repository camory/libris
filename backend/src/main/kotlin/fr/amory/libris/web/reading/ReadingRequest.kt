package fr.amory.libris.web.reading

import fr.amory.libris.library.domain.reading.Rating
import fr.amory.libris.library.domain.reading.ReadingState
import fr.amory.libris.web.reading.ReadingValidation.Accepted

data class ReadingRequest(
  val state: String?,
  val rating: Int?) {
  fun validate(): ReadingValidation =
    Accepted(state?.let { ReadingState.valueOf(it) }, rating?.let { Rating(it) })
}

sealed interface ReadingValidation {
  data class Accepted(val state: ReadingState?, val rating: Rating?) : ReadingValidation
}
