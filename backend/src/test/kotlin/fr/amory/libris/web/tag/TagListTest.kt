package fr.amory.libris.web.tag

import fr.amory.libris.library.domain.tag.TagName
import fr.amory.libris.library.domain.tag.TagNames
import fr.amory.libris.web.tag.TagList.Names
import fr.amory.libris.web.tag.TagList.Refused
import io.kotest.matchers.shouldBe
import io.kotest.matchers.types.shouldBeInstanceOf
import org.junit.jupiter.api.Test

class TagListTest {
  @Test
  fun `the names of a list are its tags`() {
    // Given / When / Then
    TagList.of(listOf("manga", "à prêter")) shouldBe Names(TagNames.of(listOf(TagName("manga"), TagName("à prêter"))))
  }

  @Test
  fun `eleven names are no list`() {
    // Given / When / Then
    TagList.of((1..11).map { "tag $it" }).shouldBeInstanceOf<Refused>().error.field shouldBe "tags"
  }

  @Test
  fun `a text that is no name makes no list`() {
    // Given / When / Then
    TagList.of(listOf("manga", " manga")).shouldBeInstanceOf<Refused>().error.field shouldBe "tags"
  }

  @Test
  fun `ten names are a list`() {
    // Given / When / Then
    TagList.of((1..10).map { "tag $it" }) shouldBe Names(TagNames.of((1..10).map { TagName("tag $it") }))
  }

  @Test
  fun `no name is a list of none`() {
    // Given / When / Then
    TagList.of(emptyList()) shouldBe Names(null)
  }
}
