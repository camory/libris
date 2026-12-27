package fr.amory.libris.bibliography.domain

import io.kotest.assertions.throwables.shouldThrow
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test

class LanguageTest {
  @Test
  fun `two lower-case letters are a language`() {
    // Given / When / Then
    Language.of("fr")?.value shouldBe "fr"
  }

  @Test
  fun `what is not two lower-case letters is no language`() {
    // Given / When / Then
    Language.of("fre") shouldBe null
    Language.of("FR") shouldBe null
    Language.of("f") shouldBe null
    Language.of("fé") shouldBe null
    Language.of("") shouldBe null
  }

  @Test
  fun `the constructor refuses what is not two lower-case letters`() {
    // Given / When / Then
    shouldThrow<IllegalArgumentException> { Language("FR") }
  }
}
