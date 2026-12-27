package fr.amory.libris.bibliography.domain.photoscan

import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Isbn
import fr.amory.libris.bibliography.domain.Kind
import fr.amory.libris.bibliography.domain.Kind.BD
import fr.amory.libris.bibliography.domain.Kind.BOOK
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
      seriesName: String?,
      volumeNumber: Int?,
      collection: String?,
      publisher: String?,
      publicationYear: Int?,
      language: String?,
      summary: String?): ScannedPreview {
      val readTitle = title.unlessBlank()
      val readSubtitle = subtitle.unlessBlank()
      val readVolumeNumber = volumeNumber.positive()
      val series = SeriesEntry.of(seriesName, readVolumeNumber)
        ?: readVolumeNumber?.let { SeriesEntry.of(readTitle, it) }
      val titledAsItsSeries =
        (kind == BD || kind == BOOK) && readSubtitle != null && readTitle != null && series?.isNamed(readTitle) == true
      return ScannedPreview(
        isbn = isbn,
        kind = kind,
        title = if (titledAsItsSeries) readSubtitle else readTitle,
        subtitle = if (titledAsItsSeries) null else readSubtitle,
        contributions = contributions,
        series = series,
        collection = collection.unlessBlank(),
        publisher = publisher.unlessBlank(),
        publicationYear = publicationYear.positive(),
        language = language?.takeIf { LANGUAGE.matches(it) },
        summary = summary.unlessBlank(),
      )
    }
  }
}

private fun String?.unlessBlank(): String? =
  this?.takeUnless { it.isBlank() }

private fun Int?.positive(): Int? =
  this?.takeIf { it >= 1 }

private val LANGUAGE = Regex("[a-z]{2}")
