package fr.amory.libris.library.application.catalogue

import fr.amory.libris.bibliography.domain.edition.EditionRepository
import fr.amory.libris.bibliography.domain.series.SeriesRepository
import fr.amory.libris.library.domain.bookshelf.BookshelfRepository
import fr.amory.libris.library.domain.copy.CopyRepository
import fr.amory.libris.library.domain.reader.ReaderId
import org.springframework.stereotype.Service

@Service
class ListLatestEditions(
  private val bookshelves: BookshelfRepository,
  private val copies: CopyRepository,
  private val editions: EditionRepository,
  private val seriesRepository: SeriesRepository) {
  operator fun invoke(readerId: ReaderId): List<HeldEdition> {
    val readersBookshelves = readersBookshelvesOf(bookshelves, readerId)
    val editionIds = copies
      .findByBookshelfIds(readersBookshelves.keys.toList())
      .sortedByDescending { it.addedAt }
      .map { it.editionId }
      .distinct()
    return heldEditionsOf(editions, seriesRepository, copies, readersBookshelves, editionIds)
  }
}
