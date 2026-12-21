package fr.amory.libris.library.application.lookup

import fr.amory.libris.bibliography.application.lookup.EditionLookupResult
import fr.amory.libris.library.application.CopyOnBookshelf
import fr.amory.libris.library.application.ReadersView

data class IsbnLookup(
  val answer: EditionLookupResult,
  val copies: List<CopyOnBookshelf>,
  val readersView: ReadersView)
