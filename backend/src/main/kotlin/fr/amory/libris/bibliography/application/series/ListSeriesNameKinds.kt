package fr.amory.libris.bibliography.application.series

import fr.amory.libris.bibliography.domain.series.CarriedSeries
import fr.amory.libris.bibliography.domain.series.SeriesRepository
import org.springframework.stereotype.Service

@Service
class ListSeriesNameKinds(
  private val carriedSeries: CarriedSeries,
  private val seriesRepository: SeriesRepository) {
  operator fun invoke(): List<SeriesNameKinds> {
    val kindsBySeriesId = carriedSeries.findKinds()
    return seriesRepository
      .findByIds(kindsBySeriesId.keys.toList())
      .groupBy({ it.name }, { kindsBySeriesId.getValue(it.id) })
      .map { (name, kinds) -> SeriesNameKinds(name, kinds.flatten().toSet()) }
  }
}
