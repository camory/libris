package fr.amory.libris.bibliography.infrastructure.lookup

import fr.amory.libris.bibliography.domain.Isbn
import fr.amory.libris.bibliography.domain.cover.Cover
import fr.amory.libris.bibliography.domain.cover.CoverSource
import io.github.oshai.kotlinlogging.KotlinLogging
import org.springframework.http.HttpStatus.NOT_FOUND
import org.springframework.http.HttpStatus.SERVICE_UNAVAILABLE
import org.springframework.http.client.ClientHttpResponse
import org.springframework.http.client.JdkClientHttpRequestFactory
import org.springframework.web.client.RestClient
import java.net.http.HttpClient
import java.net.http.HttpClient.Redirect.NORMAL
import java.net.http.HttpClient.Version
import java.net.http.HttpClient.Version.HTTP_2
import java.time.Duration

private const val BODY_LIMIT = 5 * 1024 * 1024

internal fun sourceRestClient(baseUrl: String, timeout: Duration, version: Version = HTTP_2): RestClient {
  val client = HttpClient
    .newBuilder()
    .version(version)
    .followRedirects(NORMAL)
    .connectTimeout(timeout)
    .build()
  return RestClient
    .builder()
    .baseUrl(baseUrl)
    .requestFactory(JdkClientHttpRequestFactory(client).apply { setReadTimeout(timeout) })
    .build()
}

internal fun <T> nullOnFailure(read: () -> T?): T? =
  try {
    read()
  } catch (_: Exception) {
    null
  }

@Suppress("TooGenericExceptionCaught")
internal fun <T> nullOnLoggedFailure(source: CoverSource, isbn: Isbn, read: () -> T?): T? =
  try {
    read()
  } catch (e: Exception) {
    logFailure(source, isbn, e)
    null
  }

internal fun logFailure(source: CoverSource, isbn: Isbn, cause: Exception) {
  logger.warn(cause) { "${source.label} failed on ${isbn.digits}" }
}

private val logger = KotlinLogging.logger {}

internal fun RestClient.pictureAt(address: String, source: CoverSource, isbn: Isbn): Cover? =
  this
    .get()
    .uri(address)
    .exchange { _, response ->
      logErrorStatus(response, "picture", source, isbn)
      pictureOf(response)
    }

private fun logErrorStatus(response: ClientHttpResponse, asked: String, source: CoverSource, isbn: Isbn) {
  val status = response.statusCode
  if (status.isError && !status.isSameCodeAs(NOT_FOUND)) {
    logger.warn { "${source.label} answered the $asked of ${isbn.digits} with the status ${status.value()}" }
  }
}

private fun pictureOf(response: ClientHttpResponse): Cover? =
  bodyWithinLimit(response)
    ?.let { picture -> response.headers.contentType?.let { Cover.of(it.toString(), picture) } }

private fun bodyWithinLimit(response: ClientHttpResponse): ByteArray? {
  if (!response.statusCode.is2xxSuccessful) return null
  return response.body
    .readNBytes(BODY_LIMIT + 1)
    .takeIf { it.isNotEmpty() && it.size <= BODY_LIMIT }
}

internal fun RestClient.pageAt(address: String, source: CoverSource, isbn: Isbn): PageAnswer =
  this
    .get()
    .uri(address)
    .exchange { _, response ->
      pageAnswerOf(response).also { if (!it.refused) logErrorStatus(response, "page", source, isbn) }
    }

internal data class PageAnswer(val page: String?, val refused: Boolean)

private fun pageAnswerOf(response: ClientHttpResponse): PageAnswer =
  PageAnswer(
    page = bodyWithinLimit(response)?.decodeToString(),
    refused = response.statusCode.isSameCodeAs(SERVICE_UNAVAILABLE),
  )
