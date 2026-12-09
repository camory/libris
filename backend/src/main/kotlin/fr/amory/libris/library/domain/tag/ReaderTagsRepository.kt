package fr.amory.libris.library.domain.tag

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.reader.ReaderId

interface ReaderTagsRepository {
  fun insert(readerTags: ReaderTags): ReaderTags

  fun update(readerTags: ReaderTags): ReaderTags

  fun findByReaderAndEdition(readerId: ReaderId, editionId: EditionId): ReaderTags?

  fun findByEditionId(editionId: EditionId): List<ReaderTags>

  fun findByReaderId(readerId: ReaderId): List<ReaderTags>

  fun findByEditionIds(editionIds: List<EditionId>): List<ReaderTags>

  fun delete(id: ReaderTagsId)
}
