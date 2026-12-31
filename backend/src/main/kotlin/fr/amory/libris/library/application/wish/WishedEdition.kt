package fr.amory.libris.library.application.wish

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.application.ReadersView

data class WishedEdition(
  val editionId: EditionId,
  val readersView: ReadersView)
