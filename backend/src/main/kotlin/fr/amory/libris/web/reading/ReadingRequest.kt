package fr.amory.libris.web.reading

import fr.amory.libris.library.domain.reading.Rating
import fr.amory.libris.library.domain.reading.ReadingState
import fr.amory.libris.web.problem.ValidationErrorResponse
import fr.amory.libris.web.reading.ReadingValidation.Accepted
import fr.amory.libris.web.reading.ReadingValidation.Refused

data class ReadingRequest(
  val state: String?,
  val rating: Int?) {
  fun validate(): ReadingValidation {
    val readingRating = rating?.let { Rating.of(it) }
    return if (rating != null && readingRating == null) {
      Refused(listOf(ValidationErrorResponse("rating", "not-a-rating")))
    } else {
      Accepted(state?.let { ReadingState.valueOf(it) }, readingRating)
    }
  }
}

sealed interface ReadingValidation {
  data class Accepted(val state: ReadingState?, val rating: Rating?) : ReadingValidation

  data class Refused(val errors: List<ValidationErrorResponse>) : ReadingValidation
}
