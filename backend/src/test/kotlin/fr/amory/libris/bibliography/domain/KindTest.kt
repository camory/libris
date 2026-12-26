package fr.amory.libris.bibliography.domain

import fr.amory.libris.bibliography.domain.Kind.MANGA
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test

class KindTest {
  @Test
  fun `a kind is read by its name`() {
    Kind.of("MANGA") shouldBe MANGA
  }

  @Test
  fun `a text that names no kind is none`() {
    Kind.of("COMIC") shouldBe null
  }
}
