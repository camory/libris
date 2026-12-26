package fr.amory.libris.bibliography.infrastructure.lookup

import fr.amory.libris.bibliography.domain.Contribution
import fr.amory.libris.bibliography.domain.ContributionRole
import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Isbn
import fr.amory.libris.bibliography.domain.Kind
import fr.amory.libris.bibliography.domain.SeriesEntry
import fr.amory.libris.bibliography.domain.photoscan.PhotoScanService
import fr.amory.libris.bibliography.domain.photoscan.ScannedPreview
import org.springframework.http.MediaType.APPLICATION_JSON
import org.springframework.web.client.body
import tools.jackson.databind.JsonNode
import java.net.http.HttpClient.Version.HTTP_1_1
import java.time.Duration
import java.util.Base64

class AnthropicPhotoScanService(
  url: String,
  private val key: String,
  private val model: String,
  timeout: Duration) : PhotoScanService {
  private val http = sourceRestClient(url, timeout, HTTP_1_1)

  override fun previewIn(photos: List<ByteArray>): ScannedPreview? =
    nullOnFailure { answerTo(photos)?.let { previewOf(it.path("content").values().first().path("input")) } }

  private fun answerTo(photos: List<ByteArray>): JsonNode? =
    http
      .post()
      .uri("/v1/messages")
      .header("x-api-key", key)
      .contentType(APPLICATION_JSON)
      .body(requestFor(photos))
      .retrieve()
      .body<JsonNode>()

  private fun requestFor(photos: List<ByteArray>): Map<String, Any> =
    mapOf(
      "model" to model,
      "messages" to listOf(mapOf("role" to "user", "content" to photos.map { imageOf(it) })),
    )

  private fun previewOf(report: JsonNode): ScannedPreview =
    ScannedPreview.of(
      isbn = textOf(report, "isbn")?.let { Isbn.of(it) },
      kind = textOf(report, "kind")?.let { Kind.valueOf(it) },
      title = textOf(report, "title"),
      subtitle = textOf(report, "subtitle"),
      contributions = contributionsOf(report),
      series = SeriesEntry.of(textOf(report, "series"), numberOf(report, "volume")),
      collection = textOf(report, "collection"),
      publisher = textOf(report, "publisher"),
      publicationYear = numberOf(report, "publication_year"),
      language = textOf(report, "language"),
      summary = textOf(report, "summary"),
    )

  private fun contributionsOf(report: JsonNode): Contributions =
    Contributions.of(
      report
        .path("contributors")
        .values()
        .mapNotNull { Contribution.of(textOf(it, "name"), ContributionRole.valueOf(textOf(it, "role").orEmpty())) },
    )
}

private fun imageOf(photo: ByteArray): Map<String, Any> =
  mapOf(
    "type" to "image",
    "source" to mapOf(
      "type" to "base64",
      "media_type" to "image/jpeg",
      "data" to Base64.getEncoder().encodeToString(photo),
    ),
  )

private fun textOf(node: JsonNode, field: String): String? =
  node
    .path(field)
    .takeIf { it.isString }
    ?.asString()

private fun numberOf(node: JsonNode, field: String): Int? =
  node
    .path(field)
    .takeIf { it.isInt }
    ?.asInt()
