package fr.amory.libris.bibliography.fixture

import fr.amory.libris.bibliography.domain.Kind
import fr.amory.libris.bibliography.domain.series.CarriedSeries
import fr.amory.libris.bibliography.domain.series.SeriesId

class CarriedSeriesAnswering(private val kinds: Map<SeriesId, Set<Kind>>) : CarriedSeries {
  override fun findAll(): Set<SeriesId> =
    kinds.keys

  override fun findKinds(): Map<SeriesId, Set<Kind>> =
    kinds
}
