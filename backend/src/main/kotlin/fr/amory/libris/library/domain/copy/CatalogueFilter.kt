package fr.amory.libris.library.domain.copy

import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.tag.TagName

data class CatalogueFilter(val tag: TagName? = null, val bookshelfId: BookshelfId? = null)
