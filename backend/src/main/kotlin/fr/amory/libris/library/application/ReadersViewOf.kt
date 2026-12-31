package fr.amory.libris.library.application

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.application.catalogue.readerReadingsOf
import fr.amory.libris.library.application.tag.readersTagsOf
import fr.amory.libris.library.application.wish.ReaderWish
import fr.amory.libris.library.domain.bookshelf.BookshelfRepository
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.reader.ReaderRepository
import fr.amory.libris.library.domain.reading.ReadingRepository
import fr.amory.libris.library.domain.tag.ReaderTagsRepository
import fr.amory.libris.library.domain.wish.WishRepository
import org.springframework.stereotype.Service

@Service
class ReadersViewOf(
  private val readings: ReadingRepository,
  private val readers: ReaderRepository,
  private val readerTagsRepository: ReaderTagsRepository,
  private val wishes: WishRepository,
  private val bookshelves: BookshelfRepository) {
  operator fun invoke(readerId: ReaderId, editionId: EditionId, readersCopies: List<CopyOnBookshelf>): ReadersView {
    val wish = wishes.findByReaderAndEdition(readerId, editionId)
    val othersWishes = othersWishesFor(readerId, editionId)
    if (readersCopies.isEmpty()) return ReadersView(null, emptyList(), emptyList(), wish, othersWishes)
    return ReadersView(
      readings.findByReaderAndEdition(readerId, editionId),
      readerReadingsOf(readings, readers, readerId, editionId),
      readersTagsOf(readerTagsRepository, readerId, editionId),
      wish,
      othersWishes,
    )
  }

  private fun othersWishesFor(readerId: ReaderId, editionId: EditionId): List<ReaderWish> {
    val readersBookshelves = bookshelves.findByMember(readerId)
    val othersWishes = wishes
      .findByEditionId(editionId)
      .filter { it.readerId != readerId }
      .filter { wish -> readersBookshelves.any { it.hasMember(wish.readerId) } }
    val readersById = readers
      .findByIds(othersWishes.map { it.readerId })
      .associateBy { it.id }
    return othersWishes.mapNotNull { wish ->
      readersById[wish.readerId]?.let { ReaderWish(it.id, it.displayName, wish.wishedAt) }
    }
  }
}
