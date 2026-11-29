package fr.amory.libris.library.application.catalogue

import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.reading.Rating
import fr.amory.libris.library.domain.reading.ReadingState

data class HouseholdReading(
  val readerId: ReaderId,
  val displayName: String,
  val state: ReadingState?,
  val rating: Rating?)
