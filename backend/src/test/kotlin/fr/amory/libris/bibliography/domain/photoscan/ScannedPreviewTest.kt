package fr.amory.libris.bibliography.domain.photoscan

import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind
import fr.amory.libris.bibliography.domain.Kind.BD
import fr.amory.libris.bibliography.domain.Kind.MANGA
import fr.amory.libris.bibliography.domain.SeriesEntry
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test

class ScannedPreviewTest {
  @Test
  fun `a BD titled as its series takes its subtitle as title`() {
    // When
    val preview = scanned(BD, title = "Murena", subtitle = "À l'ombre de Mithra", SeriesEntry("Murena", 14))

    // Then
    preview.title shouldBe "À l'ombre de Mithra"
    preview.subtitle shouldBe null
  }

  @Test
  fun `a manga titled as its series keeps its title and subtitle`() {
    // When
    val preview = scanned(MANGA, title = "One Piece", subtitle = "Romance Dawn", SeriesEntry("One Piece", 1))

    // Then
    preview.title shouldBe "One Piece"
    preview.subtitle shouldBe "Romance Dawn"
  }

  @Test
  fun `a BD titled as its series with no subtitle keeps its title`() {
    // When
    val preview = scanned(BD, title = "Murena", subtitle = null, SeriesEntry("Murena", 14))

    // Then
    preview.title shouldBe "Murena"
    preview.subtitle shouldBe null
  }

  @Test
  fun `an empty text is not read`() {
    // When
    val preview = scanned(title = "", subtitle = "", collection = "", publisher = "", language = "", summary = "\n")

    // Then
    preview.title shouldBe null
    preview.subtitle shouldBe null
    preview.collection shouldBe null
    preview.publisher shouldBe null
    preview.language shouldBe null
    preview.summary shouldBe null
  }

  @Test
  fun `a BD titled as its series with an empty subtitle keeps its title`() {
    // When
    val preview = scanned(BD, title = "Murena", subtitle = "", SeriesEntry("Murena", 14))

    // Then
    preview.title shouldBe "Murena"
    preview.subtitle shouldBe null
  }

  @Test
  fun `a zero is not read`() {
    // When
    val preview = scanned(series = SeriesEntry("Murena", 0), publicationYear = 0)

    // Then
    preview.publicationYear shouldBe null
    preview.series shouldBe SeriesEntry("Murena", null)
  }

  @Test
  fun `a number below zero is not read`() {
    // When
    val preview = scanned(series = SeriesEntry("Murena", -14), publicationYear = -2026)

    // Then
    preview.publicationYear shouldBe null
    preview.series shouldBe SeriesEntry("Murena", null)
  }

  @Test
  fun `a language that is no two-letter code is not read`() {
    scanned(language = "French").language shouldBe null
  }

  @Test
  fun `a language in capitals is not read`() {
    scanned(language = "FR").language shouldBe null
  }

  @Suppress("LongParameterList")
  private fun scanned(
    kind: Kind = BD,
    title: String = "Murena",
    subtitle: String? = "À l'ombre de Mithra",
    series: SeriesEntry = SeriesEntry("Murena", 14),
    collection: String? = null,
    publisher: String? = "Dargaud",
    publicationYear: Int? = 2026,
    language: String? = "fr",
    summary: String? = null) =
    ScannedPreview.of(
      isbn = null,
      kind = kind,
      title = title,
      subtitle = subtitle,
      contributions = Contributions.of(emptyList()),
      series = series,
      collection = collection,
      publisher = publisher,
      publicationYear = publicationYear,
      language = language,
      summary = summary,
    )
}
