package fr.amory.libris.bibliography.application.lookup

import fr.amory.libris.bibliography.domain.lookup.CoverCandidates
import fr.amory.libris.bibliography.domain.lookup.EditionPreview

sealed class EditionLookupResult {
  data class Held(val heldPreview: HeldPreview) : EditionLookupResult()

  data class Found(val preview: EditionPreview, val covers: CoverCandidates) : EditionLookupResult()

  data object UnknownIsbn : EditionLookupResult()

  data object SourcesUnavailable : EditionLookupResult()
}
