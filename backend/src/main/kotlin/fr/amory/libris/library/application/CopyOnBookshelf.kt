package fr.amory.libris.library.application

import fr.amory.libris.library.domain.copy.CopyId

data class CopyOnBookshelf(
  val copyId: CopyId,
  val bookshelf: ReaderBookshelf)
