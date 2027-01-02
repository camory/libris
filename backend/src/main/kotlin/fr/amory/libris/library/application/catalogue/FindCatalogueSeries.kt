package fr.amory.libris.library.application.catalogue

import fr.amory.libris.bibliography.domain.edition.EditionRepository
import fr.amory.libris.bibliography.domain.series.SeriesId
import fr.amory.libris.bibliography.domain.series.SeriesRepository
import fr.amory.libris.library.application.CopyOnBookshelf
import fr.amory.libris.library.application.catalogue.FindCatalogueSeriesResult.Found
import fr.amory.libris.library.application.catalogue.FindCatalogueSeriesResult.NoSuchSeries
import fr.amory.libris.library.application.readersBookshelvesOf
import fr.amory.libris.library.domain.bookshelf.BookshelfRepository
import fr.amory.libris.library.domain.copy.CatalogueEditions
import fr.amory.libris.library.domain.copy.CopyRepository
import fr.amory.libris.library.domain.reader.ReaderId
import org.springframework.stereotype.Service

@Service
class FindCatalogueSeries(
  private val catalogueEditions: CatalogueEditions,
  private val bookshelves: BookshelfRepository,
  private val copies: CopyRepository,
  private val editions: EditionRepository,
  private val seriesRepository: SeriesRepository) {
  operator fun invoke(readerId: ReaderId, seriesId: SeriesId): FindCatalogueSeriesResult {
    val readersBookshelves = readersBookshelvesOf(bookshelves, readerId)
    val copiesByEditionId = copies
      .findByBookshelfIds(readersBookshelves.keys.toList())
      .groupBy { it.editionId }
    val readersEditions = editions.findByIds(copiesByEditionId.keys.toList())
    val seriesEditions = readersEditions.filter { it.seriesVolume?.seriesId == seriesId }
    if (seriesEditions.isEmpty()) return NoSuchSeries
    val seriesById = seriesRepository
      .findByIds(readersEditions.mapNotNull { it.seriesVolume?.seriesId }.distinct())
      .associateBy { it.id }
    val series = seriesById.getValue(seriesId)
    return Found(
      catalogueSeriesOf(
        series,
        seriesEditions,
        catalogueEditions.findFirstOfEachSeries(readerId),
        seriesById.values,
      ),
      seriesEditions.map { edition ->
        HeldEdition(
          edition,
          edition.seriesVolume?.entryIn(series),
          copiesByEditionId
            .getValue(edition.id)
            .map { CopyOnBookshelf(it.id, readersBookshelves.getValue(it.bookshelfId)) },
        )
      },
    )
  }
}
