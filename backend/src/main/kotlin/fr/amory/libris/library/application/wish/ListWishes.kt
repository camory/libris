package fr.amory.libris.library.application.wish

import fr.amory.libris.bibliography.domain.edition.EditionRepository
import fr.amory.libris.bibliography.domain.series.SeriesRepository
import fr.amory.libris.library.application.catalogue.heldEditionsWithOrWithoutCopyOf
import fr.amory.libris.library.application.readersBookshelvesOf
import fr.amory.libris.library.domain.bookshelf.BookshelfRepository
import fr.amory.libris.library.domain.copy.CopyRepository
import fr.amory.libris.library.domain.reader.Reader
import fr.amory.libris.library.domain.wish.WishRepository
import org.springframework.stereotype.Service

@Service
class ListWishes(
  private val wishes: WishRepository,
  private val editions: EditionRepository,
  private val seriesRepository: SeriesRepository,
  private val bookshelves: BookshelfRepository,
  private val copies: CopyRepository) {
  operator fun invoke(reader: Reader): List<WishedBy> {
    val wishesByEdition = wishes
      .findByReader(reader.id)
      .associateBy { it.editionId }
    return heldEditionsWithOrWithoutCopyOf(
      editions,
      seriesRepository,
      copies,
      readersBookshelvesOf(bookshelves, reader.id),
      wishesByEdition.keys.toList(),
    ).map {
      val wish = wishesByEdition.getValue(it.edition.id)
      WishedBy(it, listOf(ReaderWish(reader.id, reader.displayName, wish.wishedAt)))
    }
  }
}
