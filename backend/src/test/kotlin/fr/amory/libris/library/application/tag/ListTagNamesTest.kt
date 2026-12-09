package fr.amory.libris.library.application.tag

import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.tag.TagName
import fr.amory.libris.library.fixture.VisibleTagNamesAnswering
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test

class ListTagNamesTest {
  @Test
  fun `the names the reader can see are answered`() {
    // Given
    val visibleTagNames = VisibleTagNamesAnswering(listOf(PIRATES, A_PRETER))
    val listTagNames = ListTagNames(visibleTagNames)

    // When
    val names = listTagNames(LEA)

    // Then
    names shouldBe listOf(PIRATES, A_PRETER)
    visibleTagNames.asked shouldBe listOf(LEA)
  }
}

private val PIRATES = TagName("pirates")

private val A_PRETER = TagName("à prêter")

private val LEA = ReaderId.new()
