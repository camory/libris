package fr.amory.libris.bibliography.application.series

import fr.amory.libris.bibliography.domain.SeriesEntry
import fr.amory.libris.bibliography.domain.edition.Edition
import fr.amory.libris.bibliography.domain.series.SeriesRepository

internal fun seriesEntryOf(seriesRepository: SeriesRepository, edition: Edition): SeriesEntry? =
  edition.seriesVolume?.let { volume -> seriesRepository.findById(volume.seriesId)?.let(volume::entryIn) }
