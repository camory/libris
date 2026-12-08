package fr.amory.libris.library.application.tag

import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.tag.TagName
import org.springframework.stereotype.Service

@Service
class ListTagNames {
  @Suppress("UnusedParameter")
  operator fun invoke(readerId: ReaderId): List<TagName> =
    emptyList()
}
