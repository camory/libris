package fr.amory.libris.library.application.tag

import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.tag.TagName
import fr.amory.libris.library.domain.tag.VisibleTagNames
import org.springframework.stereotype.Service

@Service
class ListTagNames(private val visibleTagNames: VisibleTagNames) {
  operator fun invoke(readerId: ReaderId): List<TagName> =
    visibleTagNames.findByReader(readerId)
}
