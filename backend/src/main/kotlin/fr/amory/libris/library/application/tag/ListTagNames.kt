package fr.amory.libris.library.application.tag

import fr.amory.libris.library.domain.bookshelf.BookshelfRepository
import fr.amory.libris.library.domain.copy.CopyRepository
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.tag.ReaderTagsRepository
import fr.amory.libris.library.domain.tag.TagName
import org.springframework.stereotype.Service

@Service
class ListTagNames(
  private val bookshelves: BookshelfRepository,
  private val copies: CopyRepository,
  private val readerTagsRepository: ReaderTagsRepository) {
  operator fun invoke(readerId: ReaderId): List<TagName> {
    val readersBookshelves = bookshelves.findByMember(readerId)
    val readersCopies = copies.findByBookshelfIds(readersBookshelves.map { it.id })
    val catalogueTags = readerTagsRepository.findByEditionIds(readersCopies.map { it.editionId })
    return (catalogueTags + readerTagsRepository.findByReaderId(readerId))
      .flatMap { it.names }
      .distinct()
  }
}
