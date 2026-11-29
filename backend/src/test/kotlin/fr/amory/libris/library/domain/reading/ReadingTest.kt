package fr.amory.libris.library.domain.reading

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.reader.ReaderId
import io.kotest.assertions.throwables.shouldThrow
import org.junit.jupiter.api.Test
import java.time.Instant

class ReadingTest {
  @Test
  fun `a reading of neither a state nor a rating cannot be built`() {
    shouldThrow<IllegalArgumentException> {
      Reading(ReadingId.new(), ReaderId.new(), EditionId.new(), null, null, Instant.parse("2026-11-29T09:30:00Z"))
    }
  }
}
