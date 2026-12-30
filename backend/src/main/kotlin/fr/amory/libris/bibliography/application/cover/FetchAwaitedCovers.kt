package fr.amory.libris.bibliography.application.cover

import fr.amory.libris.bibliography.domain.cover.AwaitedCover
import fr.amory.libris.bibliography.domain.cover.AwaitedCoverRepository
import fr.amory.libris.bibliography.domain.cover.CoverFetch
import fr.amory.libris.bibliography.domain.cover.CoverFetches
import fr.amory.libris.bibliography.domain.cover.CoverStore
import fr.amory.libris.bibliography.domain.cover.FetchedCover
import fr.amory.libris.bibliography.domain.edition.EditionRepository
import io.github.oshai.kotlinlogging.KotlinLogging
import org.springframework.stereotype.Service
import org.springframework.transaction.support.TransactionOperations
import java.time.Clock
import java.time.Instant

@Service
class FetchAwaitedCovers(
  private val awaitedCovers: AwaitedCoverRepository,
  coverFetches: List<CoverFetch>,
  private val covers: CoverStore,
  private val editions: EditionRepository,
  private val transactions: TransactionOperations,
  private val clock: Clock) {
  private val coverFetches = CoverFetches.of(coverFetches)
  private val logger = KotlinLogging.logger {}

  operator fun invoke() {
    val now = clock.instant()
    awaitedCovers
      .findAll()
      .filter { it.isDueAt(now) }
      .forEach { take(it, now) }
  }

  @Suppress("TooGenericExceptionCaught")
  private fun take(awaitedCover: AwaitedCover, now: Instant) {
    awaitedCovers.update(awaitedCover.attempted(now))
    try {
      coverFetches
        .coverFor(awaitedCover.isbn, awaitedCover.chosenSource)
        ?.let { store(awaitedCover, it) }
    } catch (e: Exception) {
      logger.warn(e) { "Fetching the awaited cover of ${awaitedCover.isbn.digits} failed" }
    }
  }

  private fun store(awaitedCover: AwaitedCover, fetchedCover: FetchedCover) {
    covers.write(fetchedCover.cover)
    val edition = editions.findByIsbn(awaitedCover.isbn)
    transactions.executeWithoutResult {
      edition?.let { editions.update(it.copy(coverName = fetchedCover.cover.name)) }
      awaitedCovers.delete(awaitedCover)
    }
    logger.info { "Stored the cover of ${awaitedCover.isbn.digits} from ${fetchedCover.source.label}" }
  }
}
