package fr.amory.libris.library.application

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.application.catalogue.readerReadingsOf
import fr.amory.libris.library.application.tag.readersTagsOf
import fr.amory.libris.library.application.wish.ReaderWish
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
  private val wishes: WishRepository) {
  operator fun invoke(readerId: ReaderId, editionId: EditionId, readersCopies: List<CopyOnBookshelf>): ReadersView {
    val wish = wishes.findByReaderAndEdition(readerId, editionId)
    if (readersCopies.isEmpty()) return ReadersView(null, emptyList(), emptyList(), wish, emptyList())
    return ReadersView(
      readings.findByReaderAndEdition(readerId, editionId),
      readerReadingsOf(readings, readers, readerId, editionId),
      readersTagsOf(readerTagsRepository, readerId, editionId),
      wish,
      readersWishesFor(editionId),
    )
  }

  private fun readersWishesFor(editionId: EditionId): List<ReaderWish> {
    val editionsWishes = wishes.findByEditionId(editionId)
    val readersById = readers
      .findByIds(editionsWishes.map { it.readerId })
      .associateBy { it.id }
    return editionsWishes.mapNotNull { wish ->
      readersById[wish.readerId]?.let { ReaderWish(it.id, it.displayName, wish.wishedAt) }
    }
  }
}
