package fr.amory.libris.bibliography.infrastructure.lookup

import fr.amory.libris.fixture.MutableClock
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import java.time.Duration
import java.time.Duration.ofSeconds
import kotlin.time.Duration.Companion.hours
import kotlin.time.Duration.Companion.seconds
import kotlin.time.toKotlinDuration

class PagePaceTest {
  private val clock = MutableClock()
  private val waits = mutableListOf<Duration>()
  private val pace =
    PagePace(clock) {
      waits += it
      clock.advance(it.toKotlinDuration())
    }

  @Test
  fun `a page asked two seconds after the last one waits three seconds`() {
    // Given
    pace.waitForNextPage()
    clock.advance(2.seconds)

    // When
    pace.waitForNextPage()

    // Then
    waits shouldBe listOf(ofSeconds(3))
  }

  @Test
  fun `a page asked five seconds after the last one does not wait`() {
    // Given
    pace.waitForNextPage()
    clock.advance(5.seconds)

    // When
    pace.waitForNextPage()

    // Then
    waits shouldBe emptyList()
  }

  @Test
  fun `a page asked six seconds after the last one does not wait`() {
    // Given
    pace.waitForNextPage()
    clock.advance(6.seconds)

    // When
    pace.waitForNextPage()

    // Then
    waits shouldBe emptyList()
  }

  @Test
  fun `the five seconds count from the moment the last page was asked, its own wait over`() {
    // Given
    pace.waitForNextPage()
    clock.advance(2.seconds)
    pace.waitForNextPage()
    clock.advance(2.seconds)

    // When
    pace.waitForNextPage()

    // Then
    waits shouldBe listOf(ofSeconds(3), ofSeconds(3))
  }

  @Test
  fun `a page asked after the clock went back an hour waits five seconds`() {
    // Given
    pace.waitForNextPage()
    clock.advance((-1).hours)

    // When
    pace.waitForNextPage()

    // Then
    waits shouldBe listOf(ofSeconds(5))
  }
}
