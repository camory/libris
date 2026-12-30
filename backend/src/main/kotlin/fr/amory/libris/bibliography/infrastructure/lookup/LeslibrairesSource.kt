package fr.amory.libris.bibliography.infrastructure.lookup

import fr.amory.libris.bibliography.domain.Isbn
import fr.amory.libris.bibliography.domain.cover.Cover
import fr.amory.libris.bibliography.domain.cover.CoverFetch
import fr.amory.libris.bibliography.domain.cover.CoverSource.LESLIBRAIRES
import io.github.oshai.kotlinlogging.KotlinLogging
import java.net.URI
import java.time.Duration

class LeslibrairesSource(private val baseUrl: String, timeout: Duration, private val pace: PagePace) : CoverFetch {
  override val coverSource = LESLIBRAIRES
  private val http = sourceRestClient(baseUrl, timeout)
  private val logger = KotlinLogging.logger {}

  override fun coverFor(isbn: Isbn): Cover? =
    nullOnLoggedFailure(LESLIBRAIRES, isbn) {
      pageOf(isbn)
        ?.takeIf { isbnIn(it) == isbn.digits }
        ?.let { pictureAddressIn(it) }
        ?.let { http.pictureAt(it, LESLIBRAIRES, isbn) }
    }

  private fun pageOf(isbn: Isbn): String? =
    (1..ASKS_AT_MOST)
      .asSequence()
      .map { ask -> askPageOf(isbn, ask) }
      .firstOrNull { !it.refused }
      ?.page

  private fun askPageOf(isbn: Isbn, ask: Int): PageAnswer {
    pace.waitForNextPage()
    val answer = http.pageAt("/article/${isbn.digits}", LESLIBRAIRES, isbn)
    if (answer.refused) {
      logger.warn { "${LESLIBRAIRES.label} refused the page of ${isbn.digits}, ask $ask of $ASKS_AT_MOST" }
    }
    return answer
  }

  private fun isbnIn(page: String): String? =
    ISBN
      .find(page)
      ?.let { it.groupValues[1] }

  private fun pictureAddressIn(page: String): String? =
    PICTURE
      .find(page)
      ?.let { URI(baseUrl).resolve(it.groupValues[1]).toString() }

  private companion object {
    const val ASKS_AT_MOST = 5
    val ISBN = Regex("""<meta(?=[^>]*\sitemprop="gtin13")[^>]*\scontent="([^"]+)"""")
    val PICTURE = Regex("""<img(?=[^>]*\sitemprop="image")[^>]*\ssrc="([^"]+)"""")
  }
}
