package fr.amory.libris.bibliography.domain.series

import fr.amory.libris.bibliography.domain.Kind.BOOK
import fr.amory.libris.bibliography.domain.Kind.MANGA
import io.kotest.assertions.throwables.shouldThrow
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test

class SeriesTest {
  @Test
  fun `a series without a name is refused`() {
    shouldThrow<IllegalArgumentException> { Series(SeriesId.new(), " ", MANGA) }
  }

  @Test
  fun `a manga and a livre of one name share their name`() {
    // Given
    val manga = Series(SeriesId.new(), "One piece", MANGA)
    val livre = Series(SeriesId.new(), "One piece", BOOK)

    // When / Then
    manga.sharesNameWith(livre) shouldBe true
  }

  @Test
  fun `a manga does not share its name with itself`() {
    // Given
    val manga = Series(SeriesId.new(), "One piece", MANGA)

    // When / Then
    manga.sharesNameWith(manga) shouldBe false
  }

  @Test
  fun `a manga and a livre of two names do not share a name`() {
    // Given
    val manga = Series(SeriesId.new(), "One piece", MANGA)
    val livre = Series(SeriesId.new(), "Fondation", BOOK)

    // When / Then
    manga.sharesNameWith(livre) shouldBe false
  }
}
