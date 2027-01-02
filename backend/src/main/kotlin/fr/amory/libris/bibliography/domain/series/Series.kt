package fr.amory.libris.bibliography.domain.series

import fr.amory.libris.bibliography.domain.Kind

data class Series(
  val id: SeriesId,
  val name: String,
  val kind: Kind) {
  init {
    require(name.isNotBlank()) { "a series needs a name" }
  }

  fun sharesNameWith(other: Series): Boolean =
    name == other.name && kind != other.kind
}
