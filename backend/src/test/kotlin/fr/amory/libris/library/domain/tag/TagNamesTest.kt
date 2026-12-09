package fr.amory.libris.library.domain.tag

import io.kotest.matchers.collections.shouldContainExactlyInAnyOrder
import io.kotest.matchers.nulls.shouldNotBeNull
import org.junit.jupiter.api.Test

class TagNamesTest {
  @Test
  fun `the names of a list are held`() {
    // When
    val names = TagNames.of(listOf(MANGA, A_PRETER))

    // Then
    names.shouldNotBeNull().toList() shouldContainExactlyInAnyOrder listOf(MANGA, A_PRETER)
  }
}

private val MANGA = TagName("manga")

private val A_PRETER = TagName("à prêter")
