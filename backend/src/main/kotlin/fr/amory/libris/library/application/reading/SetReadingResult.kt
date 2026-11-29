package fr.amory.libris.library.application.reading

import fr.amory.libris.library.domain.reading.Reading

sealed class SetReadingResult {
  data class Kept(val reading: Reading) : SetReadingResult()

  data object Forgotten : SetReadingResult()

  data object NoSuchEdition : SetReadingResult()
}
