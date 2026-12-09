package fr.amory.libris.library.application.tag

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.tag.TagNames
import org.springframework.stereotype.Service

@Service
class SetTags {
  @Suppress("UnusedParameter")
  operator fun invoke(readerId: ReaderId, editionId: EditionId, names: TagNames?): SetTagsResult =
    SetTagsResult.NoSuchEdition
}
