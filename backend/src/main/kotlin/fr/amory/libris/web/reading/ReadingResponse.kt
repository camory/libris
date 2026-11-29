package fr.amory.libris.web.reading

import fr.amory.libris.library.domain.reading.ReadingState

data class ReadingResponse(
  val state: ReadingState?,
  val rating: Int?)
