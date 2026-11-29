package fr.amory.libris.library.application.reading

import fr.amory.libris.library.domain.reading.Rating
import fr.amory.libris.library.domain.reading.ReadingState

sealed class SetReadingResult {
  data class Kept(val state: ReadingState?, val rating: Rating?) : SetReadingResult()

  data object Forgotten : SetReadingResult()

  data object NoSuchEdition : SetReadingResult()
}
