package fr.amory.libris.library.domain.tag

import io.kotest.assertions.throwables.shouldThrow
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test

class TagNameTest {
  @Test
  fun `a text of a few characters is a name`() {
    // Given / When / Then
    TagName.of("manga") shouldBe TagName("manga")
  }

  @Test
  fun `a text of thirty-one characters is no name`() {
    // Given / When / Then
    TagName.of("a".repeat(31)) shouldBe null
  }

  @Test
  fun `the empty text is no name`() {
    // Given / When / Then
    TagName.of("") shouldBe null
  }

  @Test
  fun `a text starting with a space is no name`() {
    // Given / When / Then
    TagName.of(" manga") shouldBe null
  }

  @Test
  fun `a text ending with a space is no name`() {
    // Given / When / Then
    TagName.of("manga ") shouldBe null
  }

  @Test
  fun `a text starting with a no-break space is no name`() {
    // Given / When / Then
    TagName.of("\u00A0manga") shouldBe null
  }

  @Test
  fun `a tag name cannot be built from what is no name`() {
    // Given / When / Then
    shouldThrow<IllegalArgumentException> { TagName(" manga") }
  }

  @Test
  fun `a text of thirty characters is a name`() {
    // Given / When / Then
    TagName.of("a".repeat(30)) shouldBe TagName("a".repeat(30))
  }

  @Test
  fun `a text with a space inside is a name`() {
    // Given / When / Then
    TagName.of("à prêter") shouldBe TagName("à prêter")
  }
}
