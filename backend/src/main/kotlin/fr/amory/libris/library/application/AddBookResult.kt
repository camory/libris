package fr.amory.libris.library.application

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.application.catalogue.HouseholdReading
import fr.amory.libris.library.application.lookup.CopyOnBookshelf
import fr.amory.libris.library.application.tag.HouseholdTag
import fr.amory.libris.library.domain.reading.Reading

sealed class AddBookResult {
  data class Added(
    val copy: CopyOnBookshelf,
    val editionId: EditionId,
    val readersReading: Reading?,
    val householdReadings: List<HouseholdReading>,
    val tags: List<HouseholdTag>) : AddBookResult()

  data object NoSuchBookshelf : AddBookResult()

  data object NotAnOwner : AddBookResult()
}
