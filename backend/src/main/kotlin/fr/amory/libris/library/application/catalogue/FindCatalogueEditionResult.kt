package fr.amory.libris.library.application.catalogue

import fr.amory.libris.library.application.tag.HouseholdTag
import fr.amory.libris.library.domain.reading.Reading

sealed class FindCatalogueEditionResult {
  data class Found(
    val held: HeldEdition,
    val readersReading: Reading?,
    val householdReadings: List<HouseholdReading>,
    val tags: List<HouseholdTag>) : FindCatalogueEditionResult()

  data object NoSuchEdition : FindCatalogueEditionResult()
}
