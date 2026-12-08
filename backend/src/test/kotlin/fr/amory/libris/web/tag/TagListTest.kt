package fr.amory.libris.web.tag

import fr.amory.libris.library.domain.tag.TagName
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test

class TagListTest {
  @Test
  fun `the names of a list are its tags, in order`() {
    // Given / When / Then
    tagListOf(listOf("manga", "à prêter")) shouldBe listOf(TagName("manga"), TagName("à prêter"))
  }

  @Test
  fun `eleven names are no list`() {
    // Given / When / Then
    tagListOf((1..11).map { "tag $it" }) shouldBe null
  }

  @Test
  fun `a text that is no name makes no list`() {
    // Given / When / Then
    tagListOf(listOf("manga", " manga")) shouldBe null
  }

  @Test
  fun `ten names are a list`() {
    // Given / When / Then
    tagListOf((1..10).map { "tag $it" }) shouldBe (1..10).map { TagName("tag $it") }
  }
}
