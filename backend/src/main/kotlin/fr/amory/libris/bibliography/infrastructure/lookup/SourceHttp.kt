package fr.amory.libris.bibliography.infrastructure.lookup

import fr.amory.libris.bibliography.domain.cover.Cover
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

internal fun RestClient.pictureAt(address: String): Cover? =
  this
    .get()
    .uri(address)
    .exchange { _, response -> pictureOf(response) }

private fun pictureOf(response: ClientHttpResponse): Cover? =
  bodyWithinLimit(response)
    ?.let { picture -> response.headers.contentType?.let { Cover.of(it.toString(), picture) } }

private fun bodyWithinLimit(response: ClientHttpResponse): ByteArray? {
  if (!response.statusCode.is2xxSuccessful) return null
  return response.body
    .readNBytes(BODY_LIMIT + 1)
    .takeIf { it.isNotEmpty() && it.size <= BODY_LIMIT }
}

internal fun RestClient.pageAt(address: String): PageAnswer =
  this
    .get()
    .uri(address)
    .exchange { _, response -> pageAnswerOf(response) }

private fun pageAnswerOf(response: ClientHttpResponse): PageAnswer =
  PageAnswer(
    page = bodyWithinLimit(response)?.decodeToString(),
    refused = response.statusCode.isSameCodeAs(SERVICE_UNAVAILABLE),
  )

internal data class PageAnswer(val page: String?, val refused: Boolean)
