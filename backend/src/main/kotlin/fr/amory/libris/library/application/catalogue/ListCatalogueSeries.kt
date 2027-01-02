package fr.amory.libris.library.application.catalogue

import fr.amory.libris.bibliography.domain.edition.EditionRepository
import fr.amory.libris.bibliography.domain.series.SeriesRepository
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.bookshelf.BookshelfRepository
import fr.amory.libris.library.domain.copy.CatalogueEditions
import fr.amory.libris.library.domain.copy.CopyRepository
import fr.amory.libris.library.domain.reader.ReaderId
import org.springframework.stereotype.Service

@Service
class ListCatalogueSeries(
  private val catalogueEditions: CatalogueEditions,
  private val bookshelves: BookshelfRepository,
  private val copies: CopyRepository,
  private val editions: EditionRepository,
  private val seriesRepository: SeriesRepository) {
  operator fun invoke(readerId: ReaderId, bookshelfId: BookshelfId?): List<CatalogueSeries> {
    val readersBookshelves = bookshelves.findByMember(readerId)
    val readersCopies = copies.findByBookshelfIds(readersBookshelves.map { it.id })
    val askedEditionIds = readersCopies
      .filter { bookshelfId == null || it.bookshelfId == bookshelfId }
      .map { it.editionId }
      .toSet()
    val firstOfEachSeries = catalogueEditions.findFirstOfEachSeries(readerId, bookshelfId)
    val editionsBySeriesId = editions
      .findByIds(readersCopies.map { it.editionId })
      .mapNotNull { edition -> edition.seriesVolume?.let { it.seriesId to edition } }
      .groupBy({ it.first }, { it.second })
    val seriesById = seriesRepository
      .findByIds(editionsBySeriesId.keys.toList())
      .associateBy { it.id }
    return editionsBySeriesId
      .mapValues { (_, seriesEditions) -> seriesEditions.filter { it.id in askedEditionIds } }
      .filterValues { it.isNotEmpty() }
      .map { (seriesId, seriesEditions) ->
        catalogueSeriesOf(seriesById.getValue(seriesId), seriesEditions, firstOfEachSeries, seriesById.values)
      }
  }
}
