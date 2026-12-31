package fr.amory.libris.library.application.catalogue

import fr.amory.libris.bibliography.application.series.seriesEntryOf
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.domain.edition.EditionRepository
import fr.amory.libris.bibliography.domain.series.SeriesRepository
import fr.amory.libris.library.application.ReadersViewOf
import fr.amory.libris.library.application.catalogue.FindCatalogueEditionResult.Found
import fr.amory.libris.library.application.catalogue.FindCatalogueEditionResult.NoSuchEdition
import fr.amory.libris.library.application.readersCopiesOf
import fr.amory.libris.library.domain.bookshelf.BookshelfRepository
import fr.amory.libris.library.domain.copy.CopyRepository
import fr.amory.libris.library.domain.reader.ReaderId
import org.springframework.stereotype.Service

@Service
class FindCatalogueEdition(
  private val bookshelves: BookshelfRepository,
  private val copies: CopyRepository,
  private val editions: EditionRepository,
  private val seriesRepository: SeriesRepository,
  private val readersViewOf: ReadersViewOf) {
  operator fun invoke(readerId: ReaderId, editionId: EditionId): FindCatalogueEditionResult {
    val readersCopies = readersCopiesOf(bookshelves, copies, readerId, editionId)
    val readersView = readersViewOf(readerId, editionId, readersCopies)
    val nobodyWishes = readersView.wish == null && readersView.wishes.isEmpty()
    if (readersCopies.isEmpty() && nobodyWishes) return NoSuchEdition
    val edition = editions
      .findByIds(listOf(editionId))
      .single()
    return Found(HeldEdition(edition, seriesEntryOf(seriesRepository, edition), readersCopies), readersView)
  }
}
