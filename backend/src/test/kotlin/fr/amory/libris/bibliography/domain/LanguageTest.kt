package fr.amory.libris.bibliography.domain

import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test

class LanguageTest {
  @Test
  fun `two lower-case letters are a language`() {
    // Given / When / Then
    Language.of("fr")?.value shouldBe "fr"
  }
}
