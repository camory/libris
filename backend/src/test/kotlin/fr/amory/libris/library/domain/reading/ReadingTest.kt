package fr.amory.libris.library.domain.reading

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.reading.ReadingState.FINISHED
import fr.amory.libris.library.domain.reading.ReadingState.READING
import io.kotest.assertions.throwables.shouldThrow
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import java.time.Instant

class ReadingTest {
  @Test
  fun `a reading of neither a state nor a rating cannot be built`() {
    shouldThrow<IllegalArgumentException> {
      Reading(ReadingId.new(), ReaderId.new(), EditionId.new(), null, null, CREATED_AT, CREATED_AT)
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

  @Test
  fun `a reading set to another state and rating stays the same reading, its state set at the instant given`() {
    // Given
    val reading = Reading(ReadingId.new(), ReaderId.new(), EditionId.new(), READING, null, CREATED_AT, CREATED_AT)

    // When
    val finished = reading.setTo(FINISHED, Rating(5), LATER)

    // Then
    finished shouldBe reading.copy(state = FINISHED, rating = Rating(5), stateSetAt = LATER)
  }

  @Test
  fun `a reading set to the same state with another rating keeps the instant its state was set`() {
    // Given
    val reading = Reading(ReadingId.new(), ReaderId.new(), EditionId.new(), READING, null, CREATED_AT, CREATED_AT)

    // When
    val rated = reading.setTo(READING, Rating(4), LATER)

    // Then
    rated shouldBe reading.copy(rating = Rating(4))
  }
}

private val CREATED_AT = Instant.parse("2026-11-29T09:30:00Z")

private val LATER = Instant.parse("2026-12-02T21:15:00Z")
