package fr.amory.libris.library.application.reading

import fr.amory.libris.bibliography.domain.edition.EditionRepository
import fr.amory.libris.bibliography.domain.series.SeriesRepository
import fr.amory.libris.library.application.catalogue.HeldEdition
import fr.amory.libris.library.application.catalogue.readersBookshelvesOf
import fr.amory.libris.library.application.lookup.CopyOnBookshelf
import fr.amory.libris.library.domain.bookshelf.BookshelfRepository
import fr.amory.libris.library.domain.copy.CopyRepository
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.reading.ReadingRepository
import fr.amory.libris.library.domain.reading.ReadingState
import org.springframework.stereotype.Service

@Service
class ListReadings(
  private val readings: ReadingRepository,
  private val editions: EditionRepository,
  private val seriesRepository: SeriesRepository,
  private val bookshelves: BookshelfRepository,
  private val copies: CopyRepository) {
  operator fun invoke(readerId: ReaderId, state: ReadingState): List<HeldEdition> {
    val editionIds = readings
      .findByReaderAndState(readerId, state)
      .sortedByDescending { it.stateSetAt }
      .map { it.editionId }
    val readersBookshelves = readersBookshelvesOf(bookshelves, readerId)
    val editionsById = editions.findByIds(editionIds).associateBy { it.id }
    val seriesById = seriesRepository
      .findByIds(editionsById.values.mapNotNull { it.seriesVolume?.seriesId }.distinct())
      .associateBy { it.id }
    val copiesByEdition = copies
      .findByEditionIds(editionIds)
      .filter { it.bookshelfId in readersBookshelves }
      .groupBy { it.editionId }
    return editionIds.map { editionId ->
      val edition = editionsById.getValue(editionId)
      HeldEdition(
        edition,
        edition.seriesVolume?.let { volume -> seriesById[volume.seriesId]?.let(volume::entryIn) },
        copiesByEdition
          .getOrDefault(editionId, emptyList())
          .map { CopyOnBookshelf(it.id, readersBookshelves.getValue(it.bookshelfId)) },
      )
    }
  }
}
