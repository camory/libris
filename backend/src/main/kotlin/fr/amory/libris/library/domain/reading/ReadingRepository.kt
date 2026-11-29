package fr.amory.libris.library.domain.reading

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.reader.ReaderId

interface ReadingRepository {
  fun insert(reading: Reading)

  fun update(reading: Reading)

  fun findByReaderAndEdition(readerId: ReaderId, editionId: EditionId): Reading?

  fun findByEditionId(editionId: EditionId): List<Reading>

  fun findByReaderAndState(readerId: ReaderId, state: ReadingState): List<Reading>

  fun delete(id: ReadingId)
}
