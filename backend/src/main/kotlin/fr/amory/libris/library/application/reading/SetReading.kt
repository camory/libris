package fr.amory.libris.library.application.reading

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.application.reading.SetReadingResult.Kept
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.reading.Rating
import fr.amory.libris.library.domain.reading.Reading
import fr.amory.libris.library.domain.reading.ReadingId
import fr.amory.libris.library.domain.reading.ReadingRepository
import fr.amory.libris.library.domain.reading.ReadingState
import org.springframework.stereotype.Service
import java.time.Clock

@Service
class SetReading(
  private val readings: ReadingRepository,
  private val clock: Clock) {
  operator fun invoke(
    readerId: ReaderId,
    editionId: EditionId,
    state: ReadingState?,
    rating: Rating?): SetReadingResult {
    val reading = readings
      .findByReaderAndEdition(readerId, editionId)
      ?.copy(state = state, rating = rating)
      ?.also { readings.update(it) }
      ?: Reading(ReadingId.new(), readerId, editionId, state, rating, clock.instant()).also { readings.insert(it) }
    return Kept(reading)
  }
}
