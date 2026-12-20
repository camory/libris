package fr.amory.libris.library.application

import fr.amory.libris.library.application.catalogue.HouseholdReading
import fr.amory.libris.library.application.tag.HouseholdTag
import fr.amory.libris.library.domain.reading.Reading

data class ReadersView(
  val reading: Reading?,
  val householdReadings: List<HouseholdReading>,
  val tags: List<HouseholdTag>)
