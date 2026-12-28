package fr.amory.libris.bibliography.infrastructure.lookup

import fr.amory.libris.bibliography.domain.Isbn
import fr.amory.libris.bibliography.domain.cover.Cover
import fr.amory.libris.bibliography.domain.cover.CoverFetch
import fr.amory.libris.bibliography.domain.cover.CoverSource.LESLIBRAIRES
import org.springframework.web.client.body
import java.net.URI
import java.time.Duration

class LeslibrairesSource(private val baseUrl: String, timeout: Duration) : CoverFetch {
  override val coverSource = LESLIBRAIRES
  private val http = sourceRestClient(baseUrl, timeout)

  override fun coverFor(isbn: Isbn): Cover? =
    nullOnFailure {
      pageOf(isbn)
        ?.takeIf { isbnIn(it) == isbn.digits }
        ?.let { pictureAddressIn(it) }
        ?.let { http.pictureAt(it) }
    }

  private fun pageOf(isbn: Isbn): String? =
    http
      .get()
      .uri("/article/${isbn.digits}")
      .retrieve()
      .body<String>()

  private fun isbnIn(page: String): String? =
    ISBN
      .find(page)
      ?.let { it.groupValues[1] }

  private fun pictureAddressIn(page: String): String? =
    PICTURE
      .find(page)
      ?.let { URI(baseUrl).resolve(it.groupValues[1]).toString() }

  private companion object {
    val ISBN = Regex("""<meta(?=[^>]*\sitemprop="gtin13")[^>]*\scontent="([^"]+)"""")
    val PICTURE = Regex("""<img(?=[^>]*\sitemprop="image")[^>]*\ssrc="([^"]+)"""")
  }
}
