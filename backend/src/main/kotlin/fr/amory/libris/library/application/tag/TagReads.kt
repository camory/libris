package fr.amory.libris.library.application.tag

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.tag.ReaderTagsRepository

internal fun readersTagsOf(
  readerTagsRepository: ReaderTagsRepository,
  readerId: ReaderId,
  editionId: EditionId): List<Tag> {
  val editionsTags = readerTagsRepository.findByEditionId(editionId)
  val readersNames = editionsTags
    .filter { it.readerId == readerId }
    .flatMap { it.names }
    .toSet()
  return editionsTags
    .flatMap { it.names }
    .distinct()
    .map { Tag(it, mine = it in readersNames) }
}
