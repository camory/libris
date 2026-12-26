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

  private fun scanned(kind: Kind, title: String?, subtitle: String?, series: SeriesEntry?) =
    ScannedPreview.of(
      isbn = null,
      kind = kind,
      title = title,
      subtitle = subtitle,
      contributions = Contributions.of(emptyList()),
      series = series,
      collection = null,
      publisher = null,
      publicationYear = null,
      language = null,
      summary = null,
    )
}
