package fr.amory.libris.library.domain.tag

import io.kotest.matchers.collections.shouldContainExactlyInAnyOrder
import io.kotest.matchers.collections.shouldHaveSize
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test

class TagNamesTest {
  @Test
  fun `the names of a list are held`() {
    // When
    val names = TagNames.of(listOf(MANGA, A_PRETER))

    // Then
    names.shouldNotBeNull().toList() shouldContainExactlyInAnyOrder listOf(MANGA, A_PRETER)
  }

  @Test
  fun `no name is no list`() {
    // Given / When / Then
    TagNames.of(emptyList()) shouldBe null
  }

  @Test
  fun `eleven names are no list`() {
    // Given / When / Then
    TagNames.of((1..11).map { TagName("tag $it") }) shouldBe null
  }

  @Test
  fun `ten names are a list`() {
    // When
    val names = TagNames.of((1..10).map { TagName("tag $it") })

    // Then
    names.shouldNotBeNull().toList() shouldHaveSize 10
  }

  @Test
  fun `a name given twice is held once`() {
    // When
    val names = TagNames.of(listOf(MANGA, A_PRETER, MANGA))

    // Then
    names.shouldNotBeNull().toList() shouldContainExactlyInAnyOrder listOf(MANGA, A_PRETER)
  }

  @Test
  fun `eleven names, two of them equal, are a list of ten`() {
    // When
    val names = TagNames.of((1..10).map { TagName("tag $it") } + TagName("tag 1"))

    // Then
    names.shouldNotBeNull().toList() shouldHaveSize 10
  }

  @Test
  fun `the order of the names makes no difference`() {
    // Given / When / Then
    TagNames.of(listOf(MANGA, A_PRETER)) shouldBe TagNames.of(listOf(A_PRETER, MANGA))
  }

  @Test
  fun `names matching but for their case are held once, under the first of the list`() {
    // When
    val names = TagNames.of(listOf(TagName("Manga"), MANGA))

    // Then
    names.shouldNotBeNull().toList() shouldBe listOf(TagName("Manga"))
  }

  @Test
  fun `names matching but for their accents are held once, under the first of the list`() {
    // When
    val names = TagNames.of(listOf(TagName("shōnen"), TagName("Shonen")))

    // Then
    names.shouldNotBeNull().toList() shouldBe listOf(TagName("shōnen"))
  }

  @Test
  fun `names matching but for a ligature spelt out are held once, under the first of the list`() {
    // When
    val names = TagNames.of(listOf(TagName("coup de cœur"), TagName("Coup de coeur")))
    val tied = TagNames.of(listOf(TagName("ex æquo"), TagName("ex aequo")))

    // Then
    names.shouldNotBeNull().toList() shouldBe listOf(TagName("coup de cœur"))
    tied.shouldNotBeNull().toList() shouldBe listOf(TagName("ex æquo"))
  }

  @Test
  fun `names apart by a hyphen are both held`() {
    // When
    val names = TagNames.of(listOf(A_PRETER, TagName("à-prêter")))

    // Then
    names.shouldNotBeNull().toList() shouldContainExactlyInAnyOrder listOf(A_PRETER, TagName("à-prêter"))
  }
}

private val MANGA = TagName("manga")

private val A_PRETER = TagName("à prêter")
