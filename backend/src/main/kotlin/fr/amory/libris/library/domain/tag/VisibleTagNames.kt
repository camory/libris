package fr.amory.libris.library.domain.tag

import fr.amory.libris.library.domain.reader.ReaderId

interface VisibleTagNames {
  fun findByReader(readerId: ReaderId): List<TagName>
}
