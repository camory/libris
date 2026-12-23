package fr.amory.libris.web.bookshelf

import fr.amory.libris.bibliography.domain.ContributionRole.WRITER
import fr.amory.libris.bibliography.domain.Kind.MANGA
import fr.amory.libris.bibliography.domain.cover.CoverSource.INVENTAIRE
import fr.amory.libris.web.bookshelf.NewEditionValidation.Accepted
import fr.amory.libris.web.bookshelf.NewEditionValidation.Refused
import io.kotest.matchers.shouldBe
import io.kotest.matchers.types.shouldBeInstanceOf
import org.junit.jupiter.api.Test

class NewEditionRequestTest {
  @Test
  fun `a blank title is refused`() {
    // Given
    val request = romanceDawn(title = " ")

    // When / Then
    request.validate().shouldBeInstanceOf<Refused>().errors.map { it.field } shouldBe listOf("title")
  }

  @Test
  fun `the thirteen digits with separators are not an isbn13`() {
    // Given
    val request = romanceDawn(isbn13 = "978-2-7234-8852-5")

    // When / Then
    request.validate().shouldBeInstanceOf<Refused>().errors.map { it.field } shouldBe listOf("isbn13")
  }

  @Test
  fun `an author without a name is refused`() {
    // Given
    val request = romanceDawn(author = " ")

    // When / Then
    request.validate().shouldBeInstanceOf<Refused>().errors.map { it.field } shouldBe listOf("contributions")
  }

  @Test
  fun `a series without a name is refused`() {
    // Given
    val request = romanceDawn(series = " ")

    // When / Then
    request.validate().shouldBeInstanceOf<Refused>().errors.map { it.field } shouldBe listOf("series")
  }

  @Test
  fun `every refused field has its error`() {
    // Given
    val request = romanceDawn(isbn13 = "9782723488526", title = " ")

    // When / Then
    request.validate().shouldBeInstanceOf<Refused>().errors.map { it.field } shouldBe listOf("isbn13", "title")
  }

  @Test
  fun `the name of a source becomes the edition's source`() {
    // Given
    val request = romanceDawn(coverSource = "inventaire.io")

    // When / Then
    request.validate().shouldBeInstanceOf<Accepted>().newEdition.coverSource shouldBe INVENTAIRE
  }

  @Test
  fun `a name no source bears is accepted as no source`() {
    // Given
    val request = romanceDawn(coverSource = "Libris")

    // When / Then
    request.validate().shouldBeInstanceOf<Accepted>().newEdition.coverSource shouldBe null
  }

  private fun romanceDawn(
    isbn13: String = "9782723488525",
    title: String = "Romance dawn",
    author: String = "Eiichirō Oda",
    series: String = "One Piece",
    coverSource: String? = null) =
    NewEditionRequest(
      isbn13 = isbn13,
      kind = MANGA,
      title = title,
      subtitle = null,
      contributions = listOf(ContributionRequest(author, WRITER)),
      series = SeriesEntryRequest(series, 1),
      collection = null,
      publisher = "Glénat",
      publicationYear = 2013,
      language = "fr",
      pageCount = 207,
      summary = null,
      coverSource = coverSource,
    )
}
