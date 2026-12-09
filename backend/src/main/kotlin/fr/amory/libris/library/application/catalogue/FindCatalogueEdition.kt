package fr.amory.libris.library.application.catalogue

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.domain.edition.EditionRepository
import fr.amory.libris.bibliography.domain.series.SeriesRepository
import fr.amory.libris.library.application.catalogue.FindCatalogueEditionResult.Found
import fr.amory.libris.library.application.catalogue.FindCatalogueEditionResult.NoSuchEdition
import fr.amory.libris.library.application.tag.HouseholdTag
import fr.amory.libris.library.domain.bookshelf.BookshelfRepository
import fr.amory.libris.library.domain.copy.CopyRepository
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.reader.ReaderRepository
import fr.amory.libris.library.domain.reading.ReadingRepository
import fr.amory.libris.library.domain.tag.ReaderTagsRepository
import org.springframework.stereotype.Service

@Service
@Suppress("LongParameterList")
class FindCatalogueEdition(
  private val bookshelves: BookshelfRepository,
  private val copies: CopyRepository,
  private val editions: EditionRepository,
  private val seriesRepository: SeriesRepository,
  private val readings: ReadingRepository,
  private val readers: ReaderRepository,
  private val readerTagsRepository: ReaderTagsRepository) {
  operator fun invoke(readerId: ReaderId, editionId: EditionId): FindCatalogueEditionResult {
    val readersCopies = readersCopiesOf(bookshelves, copies, readerId, editionId)
    if (readersCopies.isEmpty()) return NoSuchEdition
    val edition = editions
      .findByIds(listOf(editionId))
      .single()
    return Found(
      HeldEdition(edition, seriesEntryOf(seriesRepository, edition), readersCopies),
      readings.findByReaderAndEdition(readerId, editionId),
      householdReadingsOf(readerId, editionId),
      readersTagsOf(readerId, editionId),
    )
  }

  private fun householdReadingsOf(readerId: ReaderId, editionId: EditionId): List<HouseholdReading> {
    val editionsReadings = readings
      .findByEditionId(editionId)
      .filter { it.readerId != readerId }
    val readersById = readers
      .findByIds(editionsReadings.map { it.readerId })
      .associateBy { it.id }
    return editionsReadings.mapNotNull { reading ->
      readersById[reading.readerId]?.let { HouseholdReading(it.id, it.displayName, reading.state, reading.rating) }
    }
  }

  private fun readersTagsOf(readerId: ReaderId, editionId: EditionId): List<HouseholdTag> {
    val editionsTags = readerTagsRepository.findByEditionId(editionId)
    val readersNames = editionsTags
      .filter { it.readerId == readerId }
      .flatMap { it.names }
      .toSet()
    return editionsTags
      .flatMap { it.names }
      .distinct()
      .map { HouseholdTag(it, mine = it in readersNames) }
  }
}
