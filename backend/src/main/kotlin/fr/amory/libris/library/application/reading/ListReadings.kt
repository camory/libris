package fr.amory.libris.library.application.reading

import fr.amory.libris.library.application.catalogue.HeldEdition
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.reading.ReadingState
import org.springframework.stereotype.Service

@Service
class ListReadings {
  @Suppress("UnusedParameter")
  operator fun invoke(readerId: ReaderId, state: ReadingState): List<HeldEdition> =
    emptyList()
}
