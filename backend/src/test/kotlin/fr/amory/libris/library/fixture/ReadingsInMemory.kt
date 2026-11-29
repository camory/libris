package fr.amory.libris.library.fixture

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.reading.Reading
import fr.amory.libris.library.domain.reading.ReadingId
import fr.amory.libris.library.domain.reading.ReadingRepository
import fr.amory.libris.library.domain.reading.ReadingState

class ReadingsInMemory : ReadingRepository {
  private val readings = mutableListOf<Reading>()

  val stored: List<Reading> get() = readings.toList()

  override fun insert(reading: Reading) {
    readings += reading
  }

  override fun update(reading: Reading) {
    readings.replaceAll { if (it.id == reading.id) reading else it }
  }

  override fun findByReaderAndEdition(readerId: ReaderId, editionId: EditionId): Reading? =
    readings.find { it.readerId == readerId && it.editionId == editionId }

  override fun findByEditionId(editionId: EditionId): List<Reading> =
    readings.filter { it.editionId == editionId }

  override fun findByReaderAndState(readerId: ReaderId, state: ReadingState): List<Reading> =
    readings.filter { it.readerId == readerId && it.state == state }

  override fun delete(id: ReadingId) {
    readings.removeIf { it.id == id }
  }
}
