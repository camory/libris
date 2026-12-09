package fr.amory.libris.library.application.tag

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.application.catalogue.readersCopiesOf
import fr.amory.libris.library.application.tag.SetTagsResult.Kept
import fr.amory.libris.library.application.tag.SetTagsResult.NoSuchEdition
import fr.amory.libris.library.domain.bookshelf.BookshelfRepository
import fr.amory.libris.library.domain.copy.CopyRepository
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.tag.ReaderTags
import fr.amory.libris.library.domain.tag.ReaderTagsId
import fr.amory.libris.library.domain.tag.ReaderTagsRepository
import fr.amory.libris.library.domain.tag.TagNames
import org.springframework.stereotype.Service
import org.springframework.transaction.support.TransactionOperations
import java.time.Clock

@Service
class SetTags(
  private val bookshelves: BookshelfRepository,
  private val copies: CopyRepository,
  private val readerTagsRepository: ReaderTagsRepository,
  private val clock: Clock,
  private val transactions: TransactionOperations) {
  operator fun invoke(readerId: ReaderId, editionId: EditionId, names: TagNames?): SetTagsResult =
    when {
      readersCopiesOf(bookshelves, copies, readerId, editionId).isEmpty() -> NoSuchEdition
      names == null                                                       -> remove(readerId, editionId)
      else                                                                -> keep(readerId, editionId, names)
    }

  private fun remove(readerId: ReaderId, editionId: EditionId): Kept {
    readerTagsRepository.findByReaderAndEdition(readerId, editionId)?.let { readerTagsRepository.delete(it.id) }
    return Kept(emptyList())
  }

  private fun keep(readerId: ReaderId, editionId: EditionId, names: TagNames): Kept {
    transactions.executeWithoutResult {
      readerTagsRepository
        .findByReaderAndEdition(readerId, editionId)
        ?.let { readerTagsRepository.update(it.copy(names = names)) }
        ?: readerTagsRepository.insert(ReaderTags(ReaderTagsId.new(), readerId, editionId, names, clock.instant()))
    }
    return Kept(householdTagsOf(readerId, editionId))
  }

  private fun householdTagsOf(readerId: ReaderId, editionId: EditionId): List<HouseholdTag> {
    val editionsTags = readerTagsRepository.findByEditionId(editionId)
    val readersNames = editionsTags
      .filter { it.readerId == readerId }
      .flatMap { it.names }
      .toSet()
    return editionsTags
      .flatMap { it.names }
      .distinct()
      .map { HouseholdTag(it, mine = it in readersNames) }
  }
}
