package fr.amory.libris.bibliography.domain.photoscan

import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Isbn
import fr.amory.libris.bibliography.domain.Kind
import fr.amory.libris.bibliography.domain.SeriesEntry

data class ScannedPreview(
  val isbn: Isbn?,
  val kind: Kind?,
  val title: String?,
  val subtitle: String?,
  val contributions: Contributions,
  val series: SeriesEntry?,
  val collection: String?,
  val publisher: String?,
  val publicationYear: Int?,
  val language: String?,
  val summary: String?)
