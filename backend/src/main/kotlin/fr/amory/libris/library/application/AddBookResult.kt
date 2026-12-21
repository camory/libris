package fr.amory.libris.library.application

import fr.amory.libris.bibliography.domain.edition.EditionId

sealed class AddBookResult {
  data class Added(
    val copy: CopyOnBookshelf,
    val editionId: EditionId,
    val readersView: ReadersView) : AddBookResult()

  data object NoSuchBookshelf : AddBookResult()

  data object NotAnOwner : AddBookResult()
}
