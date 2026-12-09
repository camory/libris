package fr.amory.libris.library.fixture

import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.tag.TagName
import fr.amory.libris.library.domain.tag.VisibleTagNames

class VisibleTagNamesAnswering(private val names: List<TagName>) : VisibleTagNames {
  private val readerIds = mutableListOf<ReaderId>()

  val asked: List<ReaderId> get() = readerIds.toList()

  override fun findByReader(readerId: ReaderId): List<TagName> {
    readerIds += readerId
    return names
  }
}
