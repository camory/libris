package fr.amory.libris.library.application

import fr.amory.libris.bibliography.domain.edition.EditionId

sealed class AddCopyResult {
  data class Added(
    val copy: CopyOnBookshelf,
    val editionId: EditionId,
    val readersView: ReadersView) : AddCopyResult()

  data object NoSuchBookshelf : AddCopyResult()

  data object NotAnOwner : AddCopyResult()

  data object NoSuchEdition : AddCopyResult()
}
