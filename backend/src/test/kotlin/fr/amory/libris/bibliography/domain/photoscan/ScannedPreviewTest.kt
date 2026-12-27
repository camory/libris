package fr.amory.libris.bibliography.domain.photoscan

import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind
import fr.amory.libris.bibliography.domain.Kind.BD
import fr.amory.libris.bibliography.domain.Kind.BOOK
import fr.amory.libris.bibliography.domain.Kind.MANGA
import fr.amory.libris.bibliography.domain.SeriesEntry
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test

class ScannedPreviewTest {
  @Test
  fun `a BD titled as its series takes its subtitle as title`() {
    // When
    val preview = scanned(
      BD,
      title = "Murena",
      subtitle = "À l'ombre de Mithra",
      seriesName = "Murena",
      volumeNumber = 14,
    )

    // Then
    preview.title shouldBe "À l'ombre de Mithra"
    preview.subtitle shouldBe null
  }

  @Test
  fun `a manga titled as its series keeps its title and subtitle`() {
    // When
    val preview = scanned(
      MANGA,
      title = "One Piece",
      subtitle = "Romance Dawn",
      seriesName = "One Piece",
      volumeNumber = 1,
    )

    // Then
    preview.title shouldBe "One Piece"
    preview.subtitle shouldBe "Romance Dawn"
  }

  @Test
  fun `a BD titled as its series with no subtitle keeps its title`() {
    // When
    val preview = scanned(BD, title = "Murena", subtitle = null, seriesName = "Murena", volumeNumber = 14)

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
    val preview = scanned(BD, title = "Murena", subtitle = "", seriesName = "Murena", volumeNumber = 14)

    // Then
    preview.title shouldBe "Murena"
    preview.subtitle shouldBe null
  }

  @Test
  fun `a zero is not read`() {
    // When
    val preview = scanned(volumeNumber = 0, publicationYear = 0)

    // Then
    preview.publicationYear shouldBe null
    preview.series shouldBe SeriesEntry("Murena", null)
  }

  @Test
  fun `a number below zero is not read`() {
    // When
    val preview = scanned(volumeNumber = -14, publicationYear = -2026)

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

  @Test
  fun `a volume number read with no series makes the series the title`() {
    // When
    val preview = scanned(
      BOOK,
      title = "Les Carnets de l'apothicaire",
      subtitle = null,
      seriesName = null,
      volumeNumber = 1,
    )

    // Then
    preview.series shouldBe SeriesEntry("Les Carnets de l'apothicaire", 1)
    preview.title shouldBe "Les Carnets de l'apothicaire"
  }

  @Test
  fun `a title with neither series nor volume number reads no series`() {
    scanned(seriesName = null, volumeNumber = null).series shouldBe null
  }

  @Test
  fun `a title with no series and the volume number zero reads no series`() {
    scanned(seriesName = null, volumeNumber = 0).series shouldBe null
  }

  @Test
  fun `a livre titled as its series takes its subtitle as title`() {
    // When
    val preview = scanned(
      BOOK,
      title = "Le Trône de fer",
      subtitle = "Le Donjon rouge",
      seriesName = "Le Trône de fer",
      volumeNumber = 2,
    )

    // Then
    preview.title shouldBe "Le Donjon rouge"
    preview.subtitle shouldBe null
  }

  @Test
  fun `a preview of no kind titled as its series keeps its title and subtitle`() {
    // When
    val preview = scanned(
      kind = null,
      title = "Le Trône de fer",
      subtitle = "Le Donjon rouge",
      seriesName = "Le Trône de fer",
      volumeNumber = 2,
    )

    // Then
    preview.title shouldBe "Le Trône de fer"
    preview.subtitle shouldBe "Le Donjon rouge"
  }

  @Test
  fun `a series read keeps its own name`() {
    scanned(title = "À l'ombre de Mithra", subtitle = null).series shouldBe SeriesEntry("Murena", 14)
  }

  @Test
  fun `a BD with a volume number and no series takes its title as series and its subtitle as title`() {
    // When
    val preview = scanned(
      BD,
      title = "Murena",
      subtitle = "À l'ombre de Mithra",
      seriesName = null,
      volumeNumber = 14,
    )

    // Then
    preview.series shouldBe SeriesEntry("Murena", 14)
    preview.title shouldBe "À l'ombre de Mithra"
    preview.subtitle shouldBe null
  }

  @Suppress("LongParameterList")
  private fun scanned(
    kind: Kind? = BD,
    title: String = "Murena",
    subtitle: String? = "À l'ombre de Mithra",
    seriesName: String? = "Murena",
    volumeNumber: Int? = 14,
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
      seriesName = seriesName,
      volumeNumber = volumeNumber,
      collection = collection,
      publisher = publisher,
      publicationYear = publicationYear,
      language = language,
      summary = summary,
    )
}
