package fr.amory.libris.web.reading

import fr.amory.libris.library.domain.reading.Reading
import fr.amory.libris.library.domain.reading.ReadingState

data class ReadingResponse(
  val state: ReadingState?,
  val rating: Int?) {
  companion object {
    fun from(reading: Reading): ReadingResponse =
      ReadingResponse(reading.state, reading.rating?.value)
  }
}
