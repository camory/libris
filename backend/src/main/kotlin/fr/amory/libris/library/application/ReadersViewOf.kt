package fr.amory.libris.library.application

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.application.catalogue.householdReadingsOf
import fr.amory.libris.library.application.tag.householdTagsOf
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.reader.ReaderRepository
import fr.amory.libris.library.domain.reading.ReadingRepository
import fr.amory.libris.library.domain.tag.ReaderTagsRepository
import org.springframework.stereotype.Service

@Service
class ReadersViewOf(
  private val readings: ReadingRepository,
  private val readers: ReaderRepository,
  private val readerTagsRepository: ReaderTagsRepository) {
  operator fun invoke(readerId: ReaderId, editionId: EditionId): ReadersView =
    ReadersView(
      readings.findByReaderAndEdition(readerId, editionId),
      householdReadingsOf(readings, readers, readerId, editionId),
      householdTagsOf(readerTagsRepository, readerId, editionId),
    )
}
