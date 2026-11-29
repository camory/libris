package fr.amory.libris.library.domain.reading

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.reading.ReadingState.READING
import io.kotest.assertions.throwables.shouldThrow
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import java.time.Instant

class ReadingTest {
  @Test
  fun `a reading of neither a state nor a rating cannot be built`() {
    shouldThrow<IllegalArgumentException> {
      Reading(ReadingId.new(), ReaderId.new(), EditionId.new(), null, null, Instant.parse("2026-11-29T09:30:00Z"))
    }
  }

  @Test
  fun `a state alone holds a reading`() {
    Reading.holdsAny(READING, null) shouldBe true
  }

  @Test
  fun `neither a state nor a rating holds no reading`() {
    Reading.holdsAny(null, null) shouldBe false
  }

  @Test
  fun `a rating alone holds a reading`() {
    Reading.holdsAny(null, Rating(2)) shouldBe true
  }
}
