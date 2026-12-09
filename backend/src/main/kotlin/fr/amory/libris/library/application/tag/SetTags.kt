package fr.amory.libris.library.application.tag

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.application.tag.SetTagsResult.Kept
import fr.amory.libris.library.application.tag.SetTagsResult.NoSuchEdition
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
  private val readerTagsRepository: ReaderTagsRepository,
  private val clock: Clock,
  private val transactions: TransactionOperations) {
  operator fun invoke(readerId: ReaderId, editionId: EditionId, names: TagNames?): SetTagsResult =
    when (names) {
      null -> NoSuchEdition
      else -> keep(ReaderTags(ReaderTagsId.new(), readerId, editionId, names, clock.instant()))
    }

  private fun keep(readerTags: ReaderTags): Kept {
    val kept = transactions.execute { readerTagsRepository.insert(readerTags) }
    return Kept(kept.names.map { HouseholdTag(it, mine = true) })
  }
}
