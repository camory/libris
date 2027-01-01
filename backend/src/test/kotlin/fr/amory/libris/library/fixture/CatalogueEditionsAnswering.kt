package fr.amory.libris.library.fixture

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.copy.CatalogueEditions
import fr.amory.libris.library.domain.copy.CatalogueFilter
import fr.amory.libris.library.domain.copy.CatalogueQuery
import fr.amory.libris.library.domain.copy.EditionIdPage
import fr.amory.libris.library.domain.reader.ReaderId

class CatalogueEditionsAnswering(
  private val answer: EditionIdPage = EditionIdPage(emptyList(), null),
  private val firstOfEachSeries: Set<EditionId> = emptySet(),
  private val latest: List<EditionId> = emptyList()) : CatalogueEditions {
  private val pagesAsked = mutableListOf<PageAsked>()

  private val searchesAsked = mutableListOf<SearchAsked>()

  private val firstsOfEachSeriesAsked = mutableListOf<Pair<ReaderId, BookshelfId?>>()

  private val latestsAsked = mutableListOf<Pair<ReaderId, Int>>()

  val asked: List<PageAsked> get() = pagesAsked.toList()

  val searched: List<SearchAsked> get() = searchesAsked.toList()

  val firstOfEachSeriesAsked: List<Pair<ReaderId, BookshelfId?>> get() = firstsOfEachSeriesAsked.toList()

  val latestAsked: List<Pair<ReaderId, Int>> get() = latestsAsked.toList()

  override fun findPage(readerId: ReaderId, after: EditionId?, size: Int, filter: CatalogueFilter): EditionIdPage {
    pagesAsked += PageAsked(readerId, after, size, filter)
    return answer
  }

  override fun findPage(
    readerId: ReaderId,
    query: CatalogueQuery,
    after: EditionId?,
    size: Int,
    filter: CatalogueFilter): EditionIdPage {
    searchesAsked += SearchAsked(readerId, query, after, size, filter)
    return answer
  }

  override fun findFirstOfEachSeries(readerId: ReaderId, bookshelfId: BookshelfId?): Set<EditionId> {
    firstsOfEachSeriesAsked += readerId to bookshelfId
    return firstOfEachSeries
  }

  override fun findLatest(readerId: ReaderId, size: Int): List<EditionId> {
    latestsAsked += readerId to size
    return latest
  }
}

data class PageAsked(
  val readerId: ReaderId,
  val after: EditionId?,
  val size: Int,
  val filter: CatalogueFilter)

data class SearchAsked(
  val readerId: ReaderId,
  val query: CatalogueQuery,
  val after: EditionId?,
  val size: Int,
  val filter: CatalogueFilter)
