package fr.amory.libris.bibliography.application.lookup

import fr.amory.libris.bibliography.application.series.seriesEntryOf
import fr.amory.libris.bibliography.domain.Isbn
import fr.amory.libris.bibliography.domain.edition.EditionRepository
import fr.amory.libris.bibliography.domain.lookup.EditionPreview
import fr.amory.libris.bibliography.domain.series.SeriesRepository

internal fun heldPreviewOf(
  editions: EditionRepository,
  seriesRepository: SeriesRepository,
  isbn: Isbn): HeldPreview? {
  val edition = editions.findByIsbn(isbn) ?: return null
  return EditionPreview
    .of(edition, seriesEntryOf(seriesRepository, edition))
    ?.let { HeldPreview(edition.id, it, edition.coverName) }
}
