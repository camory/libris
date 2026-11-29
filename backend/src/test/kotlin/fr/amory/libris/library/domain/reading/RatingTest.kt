package fr.amory.libris.library.domain.reading

import io.kotest.assertions.throwables.shouldThrow
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test

class RatingTest {
  @Test
  fun `five stars are a rating`() {
    Rating.of(5) shouldBe Rating(5)
  }

  @Test
  fun `one star is a rating`() {
    Rating.of(1) shouldBe Rating(1)
  }

  @Test
  fun `six stars are no rating`() {
    Rating.of(6) shouldBe null
  }

  @Test
  fun `no star is no rating`() {
    Rating.of(0) shouldBe null
  }

  @Test
  fun `six stars cannot make a rating`() {
    shouldThrow<IllegalArgumentException> { Rating(6) }
  }
}
