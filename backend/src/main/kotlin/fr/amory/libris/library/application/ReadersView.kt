package fr.amory.libris.library.application

import fr.amory.libris.library.application.catalogue.ReaderReading
import fr.amory.libris.library.application.tag.HouseholdTag
import fr.amory.libris.library.domain.reading.Reading

data class ReadersView(
  val reading: Reading?,
  val readings: List<ReaderReading>,
  val tags: List<HouseholdTag>)
