package fr.amory.libris.bibliography.domain.photoscan

import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Isbn
import fr.amory.libris.bibliography.domain.Kind
import fr.amory.libris.bibliography.domain.Kind.BD
import fr.amory.libris.bibliography.domain.SeriesEntry

@ConsistentCopyVisibility
data class ScannedPreview private constructor(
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
  val summary: String?) {
  companion object {
    @Suppress("LongParameterList")
    fun of(
      isbn: Isbn?,
      kind: Kind?,
      title: String?,
      subtitle: String?,
      contributions: Contributions,
      series: SeriesEntry?,
      collection: String?,
      publisher: String?,
      publicationYear: Int?,
      language: String?,
      summary: String?): ScannedPreview {
      val titledAsItsSeries = kind == BD && subtitle != null && title != null && series?.isNamed(title) == true
      return ScannedPreview(
        isbn = isbn,
        kind = kind,
        title = if (titledAsItsSeries) subtitle else title,
        subtitle = if (titledAsItsSeries) null else subtitle,
        contributions = contributions,
        series = series,
        collection = collection,
        publisher = publisher,
        publicationYear = publicationYear,
        language = language,
        summary = summary,
      )
    }
  }
}
