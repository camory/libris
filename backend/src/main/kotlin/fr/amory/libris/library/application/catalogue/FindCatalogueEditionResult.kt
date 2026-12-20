package fr.amory.libris.library.application.catalogue

import fr.amory.libris.library.application.ReadersView

sealed class FindCatalogueEditionResult {
  data class Found(val held: HeldEdition, val readersView: ReadersView) : FindCatalogueEditionResult()

  data object NoSuchEdition : FindCatalogueEditionResult()
}
