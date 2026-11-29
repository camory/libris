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
    val readingState = state?.let { text -> ReadingState.entries.find { it.name == text } }
    val readingRating = rating?.let { Rating.of(it) }
    val errors = buildList {
      if (state != null && readingState == null) add(ValidationErrorResponse("state", "not-a-state"))
      if (rating != null && readingRating == null) add(ValidationErrorResponse("rating", "not-a-rating"))
    }
    return if (errors.isEmpty()) Accepted(readingState, readingRating) else Refused(errors)
  }
}

sealed interface ReadingValidation {
  data class Accepted(val state: ReadingState?, val rating: Rating?) : ReadingValidation

  data class Refused(val errors: List<ValidationErrorResponse>) : ReadingValidation
}
