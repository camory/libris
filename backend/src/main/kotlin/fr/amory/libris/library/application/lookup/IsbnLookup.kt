package fr.amory.libris.library.application.lookup

import fr.amory.libris.bibliography.application.lookup.EditionLookupResult
import fr.amory.libris.library.application.catalogue.HouseholdReading
import fr.amory.libris.library.application.tag.HouseholdTag
import fr.amory.libris.library.domain.reading.Reading

data class IsbnLookup(
  val answer: EditionLookupResult,
  val copies: List<CopyOnBookshelf>,
  val readersReading: Reading?,
  val householdReadings: List<HouseholdReading>,
  val tags: List<HouseholdTag>)
