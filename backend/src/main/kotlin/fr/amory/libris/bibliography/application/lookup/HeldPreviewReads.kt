package fr.amory.libris.bibliography.application.lookup

import fr.amory.libris.bibliography.domain.Isbn
import fr.amory.libris.bibliography.domain.SeriesEntry
import fr.amory.libris.bibliography.domain.edition.Edition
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

private fun seriesEntryOf(seriesRepository: SeriesRepository, edition: Edition): SeriesEntry? =
  edition.seriesVolume?.let { volume -> seriesRepository.findById(volume.seriesId)?.let(volume::entryIn) }
