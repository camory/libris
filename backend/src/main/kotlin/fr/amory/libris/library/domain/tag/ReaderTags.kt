package fr.amory.libris.library.domain.tag

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.reader.ReaderId
import java.time.Instant

data class ReaderTags(
  val id: ReaderTagsId,
  val readerId: ReaderId,
  val editionId: EditionId,
  val names: TagNames,
  val createdAt: Instant)
