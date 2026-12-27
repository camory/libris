package fr.amory.libris.bibliography.domain

import io.kotest.assertions.throwables.shouldThrow
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test

class SeriesEntryTest {
  @Test
  fun `a series entry without a name is none`() {
    SeriesEntry.of(" ", 1) shouldBe null
    SeriesEntry.of(null, 1) shouldBe null
  }

  @Test
  fun `a series entry without a name is refused`() {
    shouldThrow<IllegalArgumentException> { SeriesEntry(" ", 1) }
  }

  @Test
  fun `a series entry is named by its name whatever the capitals and accents`() {
    SeriesEntry("Les Légendaires", 1).isNamed("les legendaires") shouldBe true
  }

  @Test
  fun `a series entry is not named by another text`() {
    SeriesEntry("Murena", 14).isNamed("Murène") shouldBe false
  }
}
