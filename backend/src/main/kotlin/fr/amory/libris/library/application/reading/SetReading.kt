package fr.amory.libris.library.application.reading

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.application.reading.SetReadingResult.NoSuchEdition
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.reading.Rating
import fr.amory.libris.library.domain.reading.ReadingState
import org.springframework.stereotype.Service

@Service
class SetReading {
  @Suppress("UnusedParameter")
  operator fun invoke(
    readerId: ReaderId,
    editionId: EditionId,
    state: ReadingState?,
    rating: Rating?): SetReadingResult =
    NoSuchEdition
}
