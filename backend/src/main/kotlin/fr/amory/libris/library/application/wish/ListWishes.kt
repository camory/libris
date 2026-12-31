package fr.amory.libris.library.application.wish

import fr.amory.libris.bibliography.domain.edition.EditionRepository
import fr.amory.libris.bibliography.domain.series.SeriesRepository
import fr.amory.libris.library.application.catalogue.heldEditionsWithOrWithoutCopyOf
import fr.amory.libris.library.application.readersBookshelvesOf
import fr.amory.libris.library.application.readersSharingWith
import fr.amory.libris.library.domain.bookshelf.BookshelfRepository
import fr.amory.libris.library.domain.copy.CopyRepository
import fr.amory.libris.library.domain.reader.Reader
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.reader.ReaderRepository
import fr.amory.libris.library.domain.wish.Wish
import fr.amory.libris.library.domain.wish.WishRepository
import org.springframework.stereotype.Service

@Service
class ListWishes(
  private val wishes: WishRepository,
  private val editions: EditionRepository,
  private val seriesRepository: SeriesRepository,
  private val bookshelves: BookshelfRepository,
  private val copies: CopyRepository,
  private val readers: ReaderRepository) {
  operator fun invoke(reader: Reader): Wishes {
    val sharingReaders = readersSharingWith(bookshelves, readers, reader.id)
    return Wishes(sharingReaders, editionsWishedBy(sharingReaders + reader, reader.id))
  }

  private fun editionsWishedBy(wishingReaders: List<Reader>, readerId: ReaderId): List<WishedBy> {
    val readersById = wishingReaders.associateBy { it.id }
    val wishesByEdition = wishes
      .findByReaderIds(wishingReaders.map { it.id })
      .sortedByDescending { it.wishedAt }
      .groupBy { it.editionId }
    return heldEditionsWithOrWithoutCopyOf(
      editions,
      seriesRepository,
      copies,
      readersBookshelvesOf(bookshelves, readerId),
      wishesByEdition.keys.toList(),
    ).map { held ->
      WishedBy(
        held,
        wishesByEdition
          .getValue(held.edition.id)
          .map { readerWishOf(readersById.getValue(it.readerId), it) },
      )
    }
  }

  private fun readerWishOf(reader: Reader, wish: Wish): ReaderWish =
    ReaderWish(reader.id, reader.displayName, wish.wishedAt)
}
