package fr.amory.libris.library.application.catalogue

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.reader.ReaderRepository
import fr.amory.libris.library.domain.reading.ReadingRepository

internal fun readerReadingsOf(
  readings: ReadingRepository,
  readers: ReaderRepository,
  readerId: ReaderId,
  editionId: EditionId): List<ReaderReading> {
  val editionsReadings = readings
    .findByEditionId(editionId)
    .filter { it.readerId != readerId }
  val readersById = readers
    .findByIds(editionsReadings.map { it.readerId })
    .associateBy { it.id }
  return editionsReadings.mapNotNull { reading ->
    readersById[reading.readerId]?.let { ReaderReading(it.id, it.displayName, reading.state, reading.rating) }
  }
}
