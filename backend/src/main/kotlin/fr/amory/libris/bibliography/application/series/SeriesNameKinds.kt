package fr.amory.libris.bibliography.application.series

import fr.amory.libris.bibliography.domain.Kind

data class SeriesNameKinds(
  val name: String,
  val kinds: Set<Kind>)
