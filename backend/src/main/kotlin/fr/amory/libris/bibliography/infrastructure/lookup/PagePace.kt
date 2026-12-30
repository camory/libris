package fr.amory.libris.bibliography.infrastructure.lookup

import java.time.Clock
import java.time.Duration
import java.time.Duration.between
import java.time.Duration.ofSeconds
import java.time.Instant

class PagePace(private val clock: Clock, private val wait: (Duration) -> Unit) {
  private var lastPageAt: Instant? = null

  fun waitForNextPage() {
    lastPageAt
      ?.let { leftToWaitSince(it) }
      ?.takeIf { it.isPositive }
      ?.let { wait(it) }
    lastPageAt = clock.instant()
  }

  private fun leftToWaitSince(lastPageAt: Instant): Duration =
    minOf(BETWEEN_PAGES - between(lastPageAt, clock.instant()), BETWEEN_PAGES)

  private companion object {
    val BETWEEN_PAGES: Duration = ofSeconds(5)
  }
}
