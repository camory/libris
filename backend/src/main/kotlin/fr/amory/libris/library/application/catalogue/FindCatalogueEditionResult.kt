package fr.amory.libris.library.application.catalogue

import fr.amory.libris.library.domain.reading.Reading

sealed class FindCatalogueEditionResult {
  data class Found(val held: HeldEdition, val readersReading: Reading?) : FindCatalogueEditionResult()

  data object NoSuchEdition : FindCatalogueEditionResult()
}
