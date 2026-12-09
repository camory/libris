package fr.amory.libris.library.fixture

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.tag.ReaderTags
import fr.amory.libris.library.domain.tag.ReaderTagsId
import fr.amory.libris.library.domain.tag.ReaderTagsRepository

class ReaderTagsInMemory : ReaderTagsRepository {
  private val readerTags = mutableListOf<ReaderTags>()

  val stored: List<ReaderTags> get() = readerTags.toList()

  override fun insert(readerTags: ReaderTags): ReaderTags {
    this.readerTags += readerTags
    return readerTags
  }

  override fun update(readerTags: ReaderTags): ReaderTags {
    this.readerTags.replaceAll { if (it.id == readerTags.id) readerTags else it }
    return readerTags
  }

  override fun findByReaderAndEdition(readerId: ReaderId, editionId: EditionId): ReaderTags? =
    readerTags.find { it.readerId == readerId && it.editionId == editionId }

  override fun findByEditionId(editionId: EditionId): List<ReaderTags> =
    readerTags.filter { it.editionId == editionId }

  override fun findByReaderId(readerId: ReaderId): List<ReaderTags> =
    readerTags.filter { it.readerId == readerId }

  override fun findByEditionIds(editionIds: List<EditionId>): List<ReaderTags> =
    readerTags.filter { it.editionId in editionIds }

  override fun delete(id: ReaderTagsId) {
    readerTags.removeIf { it.id == id }
  }
}
