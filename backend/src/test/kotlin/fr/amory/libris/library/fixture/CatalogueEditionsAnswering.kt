package fr.amory.libris.library.fixture

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.copy.CatalogueEditions
import fr.amory.libris.library.domain.copy.CatalogueQuery
import fr.amory.libris.library.domain.copy.EditionIdPage
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.tag.TagName

class CatalogueEditionsAnswering(
  private val answer: EditionIdPage = EditionIdPage(emptyList(), null),
  private val firstOfEachSeries: Set<EditionId> = emptySet(),
  private val latest: List<EditionId> = emptyList()) : CatalogueEditions {
  private val pagesAsked = mutableListOf<Triple<ReaderId, EditionId?, Int>>()

  private val searchesAsked = mutableListOf<SearchAsked>()

  private val tagsAsked = mutableListOf<TagAsked>()

  private val searchesAmongAsked = mutableListOf<SearchAmongAsked>()

  private val bookshelvesAsked = mutableListOf<BookshelfAsked>()

  private val latestsAsked = mutableListOf<Pair<ReaderId, Int>>()

  val asked: List<Triple<ReaderId, EditionId?, Int>> get() = pagesAsked.toList()

  val searched: List<SearchAsked> get() = searchesAsked.toList()

  val narrowed: List<TagAsked> get() = tagsAsked.toList()

  val searchedAmong: List<SearchAmongAsked> get() = searchesAmongAsked.toList()

  val narrowedToBookshelf: List<BookshelfAsked> get() = bookshelvesAsked.toList()

  val latestAsked: List<Pair<ReaderId, Int>> get() = latestsAsked.toList()

  override fun findPage(readerId: ReaderId, after: EditionId?, size: Int): EditionIdPage {
    pagesAsked += Triple(readerId, after, size)
    return answer
  }

  override fun findPage(readerId: ReaderId, tag: TagName, after: EditionId?, size: Int): EditionIdPage {
    tagsAsked += TagAsked(readerId, tag, after, size)
    return answer
  }

  override fun findPage(readerId: ReaderId, query: CatalogueQuery, after: EditionId?, size: Int): EditionIdPage {
    searchesAsked += SearchAsked(readerId, query, after, size)
    return answer
  }

  override fun findPage(
    readerId: ReaderId,
    tag: TagName,
    query: CatalogueQuery,
    after: EditionId?,
    size: Int): EditionIdPage {
    searchesAmongAsked += SearchAmongAsked(readerId, tag, query, after, size)
    return answer
  }

  override fun findPage(readerId: ReaderId, bookshelfId: BookshelfId, after: EditionId?, size: Int): EditionIdPage {
    bookshelvesAsked += BookshelfAsked(readerId, bookshelfId, after, size)
    return answer
  }

  override fun findFirstOfEachSeries(readerId: ReaderId): Set<EditionId> = firstOfEachSeries

  override fun findLatest(readerId: ReaderId, size: Int): List<EditionId> {
    latestsAsked += readerId to size
    return latest
  }
}

data class SearchAsked(
  val readerId: ReaderId,
  val query: CatalogueQuery,
  val after: EditionId?,
  val size: Int)

data class TagAsked(
  val readerId: ReaderId,
  val tag: TagName,
  val after: EditionId?,
  val size: Int)

data class SearchAmongAsked(
  val readerId: ReaderId,
  val tag: TagName,
  val query: CatalogueQuery,
  val after: EditionId?,
  val size: Int)

data class BookshelfAsked(
  val readerId: ReaderId,
  val bookshelfId: BookshelfId,
  val after: EditionId?,
  val size: Int)
