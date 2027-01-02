package fr.amory.libris.bibliography.application.edition

import fr.amory.libris.bibliography.application.edition.EditEditionResult.Edited
import fr.amory.libris.bibliography.application.edition.EditEditionResult.NoSuchEdition
import fr.amory.libris.bibliography.domain.Kind
import fr.amory.libris.bibliography.domain.SeriesEntry
import fr.amory.libris.bibliography.domain.edition.Edition
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.domain.edition.EditionRepository
import fr.amory.libris.bibliography.domain.series.Series
import fr.amory.libris.bibliography.domain.series.SeriesId
import fr.amory.libris.bibliography.domain.series.SeriesRepository
import fr.amory.libris.bibliography.domain.series.SeriesVolume
import org.springframework.stereotype.Service
import org.springframework.transaction.support.TransactionOperations

@Service
class EditEdition(
  private val editions: EditionRepository,
  private val seriesRepository: SeriesRepository,
  private val transactions: TransactionOperations) {
  operator fun invoke(editionId: EditionId, details: EditionDetails): EditEditionResult {
    val held = heldOf(editionId) ?: return NoSuchEdition
    write(held, details)
    return Edited(checkNotNull(heldOf(editionId)))
  }

  private fun heldOf(editionId: EditionId): Edition? =
    editions
      .findByIds(listOf(editionId))
      .singleOrNull()

  private fun write(held: Edition, details: EditionDetails) =
    transactions.executeWithoutResult {
      val seriesVolume = details.series?.let { seriesVolumeOf(it, details.kind, held.seriesVolume?.seriesId) }
      editions.update(editedOf(held, details, seriesVolume))
    }

  private fun seriesVolumeOf(seriesEntry: SeriesEntry, kind: Kind, ownSeriesId: SeriesId?): SeriesVolume {
    if (seriesRepository.findByName(seriesEntry.name).any { it.id == ownSeriesId }) {
      seriesRepository.respell(seriesEntry.name)
    }
    val name = seriesRepository.findByName(seriesEntry.name).firstOrNull()?.name ?: seriesEntry.name
    return SeriesVolume(
      seriesRepository.findOrInsert(Series(SeriesId.new(), name, kind)).id,
      seriesEntry.volumeNumber,
    )
  }

  private fun editedOf(held: Edition, details: EditionDetails, seriesVolume: SeriesVolume?): Edition =
    held.copy(
      kind = details.kind,
      title = details.title,
      subtitle = details.subtitle,
      contributions = details.contributions,
      seriesVolume = seriesVolume,
      collection = details.collection,
      publisher = details.publisher,
      publicationYear = details.publicationYear,
      language = details.language,
      pageCount = details.pageCount,
      summary = details.summary,
    )
}
