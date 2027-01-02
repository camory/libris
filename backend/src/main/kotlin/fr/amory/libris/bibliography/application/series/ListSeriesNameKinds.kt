package fr.amory.libris.bibliography.application.series

import fr.amory.libris.bibliography.domain.series.CarriedSeries
import fr.amory.libris.bibliography.domain.series.SeriesRepository
import org.springframework.stereotype.Service

@Service
class ListSeriesNameKinds(
  private val carriedSeries: CarriedSeries,
  private val seriesRepository: SeriesRepository) {
  operator fun invoke(): List<SeriesNameKinds> {
    val kinds = carriedSeries.findKinds()
    return seriesRepository
      .findByIds(kinds.keys.toList())
      .map { SeriesNameKinds(it.name, kinds.getValue(it.id)) }
  }
}
