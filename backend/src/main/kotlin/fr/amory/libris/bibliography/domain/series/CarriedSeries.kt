package fr.amory.libris.bibliography.domain.series

import fr.amory.libris.bibliography.domain.Kind

interface CarriedSeries {
  fun findAll(): Set<SeriesId>

  fun findKinds(): Map<SeriesId, Set<Kind>>
}
