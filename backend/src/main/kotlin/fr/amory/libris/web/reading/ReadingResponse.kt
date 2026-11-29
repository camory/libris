package fr.amory.libris.web.reading

import fr.amory.libris.library.application.reading.SetReadingResult.Kept
import fr.amory.libris.library.domain.reading.ReadingState

data class ReadingResponse(
  val state: ReadingState?,
  val rating: Int?) {
  companion object {
    fun from(kept: Kept): ReadingResponse =
      ReadingResponse(kept.state, kept.rating?.value)
  }
}
