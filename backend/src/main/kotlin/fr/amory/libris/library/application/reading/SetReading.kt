package fr.amory.libris.library.application.reading

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.application.catalogue.readersCopiesOf
import fr.amory.libris.library.application.reading.SetReadingResult.Forgotten
import fr.amory.libris.library.application.reading.SetReadingResult.Kept
import fr.amory.libris.library.application.reading.SetReadingResult.NoSuchEdition
import fr.amory.libris.library.domain.bookshelf.BookshelfRepository
import fr.amory.libris.library.domain.copy.CopyRepository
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
  private val bookshelves: BookshelfRepository,
  private val copies: CopyRepository,
  private val readings: ReadingRepository,
  private val clock: Clock) {
  operator fun invoke(
    readerId: ReaderId,
    editionId: EditionId,
    state: ReadingState?,
    rating: Rating?): SetReadingResult =
    when {
      readersCopiesOf(bookshelves, copies, readerId, editionId).isEmpty() -> NoSuchEdition
      !Reading.holdsAny(state, rating)                                    -> forget(readerId, editionId)
      else                                                                -> keep(readerId, editionId, state, rating)
    }

  private fun forget(readerId: ReaderId, editionId: EditionId): Forgotten {
    readings.findByReaderAndEdition(readerId, editionId)?.let { readings.delete(it.id) }
    return Forgotten
  }

  private fun keep(readerId: ReaderId, editionId: EditionId, state: ReadingState?, rating: Rating?): Kept {
    val reading = readings
      .findByReaderAndEdition(readerId, editionId)
      ?.setTo(state, rating, clock.instant())
      ?.also { readings.update(it) }
      ?: firstReading(readerId, editionId, state, rating).also { readings.insert(it) }
    return Kept(reading)
  }

  private fun firstReading(readerId: ReaderId, editionId: EditionId, state: ReadingState?, rating: Rating?): Reading {
    val now = clock.instant()
    return Reading(ReadingId.new(), readerId, editionId, state, rating, now, now)
  }
}
