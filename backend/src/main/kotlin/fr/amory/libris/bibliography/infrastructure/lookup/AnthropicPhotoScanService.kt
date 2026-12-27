package fr.amory.libris.bibliography.infrastructure.lookup

import fr.amory.libris.bibliography.domain.Contribution
import fr.amory.libris.bibliography.domain.ContributionRole
import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Isbn
import fr.amory.libris.bibliography.domain.Kind
import fr.amory.libris.bibliography.domain.Language
import fr.amory.libris.bibliography.domain.photoscan.PhotoScanService
import fr.amory.libris.bibliography.domain.photoscan.ScannedPreview
import org.springframework.http.MediaType.APPLICATION_JSON
import org.springframework.web.client.body
import tools.jackson.databind.JsonNode
import tools.jackson.databind.json.JsonMapper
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
    nullOnFailure { answerTo(photos)?.let { reportIn(it) }?.let { previewOf(it) } }

  private fun answerTo(photos: List<ByteArray>): JsonNode? =
    http
      .post()
      .uri("/v1/messages")
      .header("x-api-key", key)
      .header("anthropic-version", "2023-06-01")
      .contentType(APPLICATION_JSON)
      .body(requestFor(photos))
      .retrieve()
      .body<JsonNode>()

  private fun requestFor(photos: List<ByteArray>): Map<String, Any> =
    mapOf(
      "model" to model,
      "max_tokens" to MAX_TOKENS,
      "output_config" to mapOf("effort" to "medium"),
      "thinking" to mapOf("type" to "disabled"),
      "system" to PROMPT,
      "tools" to listOf(TOOL),
      "tool_choice" to mapOf("type" to "auto"),
      "messages" to listOf(mapOf("role" to "user", "content" to photos.map { imageOf(it) })),
    )

  private fun reportIn(answer: JsonNode): JsonNode? =
    answer
      .path("content")
      .values()
      .firstOrNull { textOf(it, "type") == "tool_use" && textOf(it, "name") == "report_edition" }
      ?.path("input")

  private fun previewOf(report: JsonNode): ScannedPreview =
    ScannedPreview.of(
      isbn = textOf(report, "isbn")?.let { Isbn.of(it) },
      kind = textOf(report, "kind")?.let { Kind.of(it) },
      title = textOf(report, "title"),
      subtitle = textOf(report, "subtitle"),
      contributions = contributionsOf(report),
      seriesName = textOf(report, "series"),
      volumeNumber = numberOf(report, "volume"),
      collection = textOf(report, "collection"),
      publisher = textOf(report, "publisher"),
      publicationYear = numberOf(report, "publication_year"),
      language = textOf(report, "language")?.let { Language.of(it) },
      summary = textOf(report, "summary"),
    )

  private fun contributionsOf(report: JsonNode): Contributions =
    Contributions.of(
      report
        .path("contributors")
        .values()
        .mapNotNull { contributionOf(it) },
    )

  private fun contributionOf(contributor: JsonNode): Contribution? =
    textOf(contributor, "role")
      ?.let { ContributionRole.of(it) }
      ?.let { Contribution.of(textOf(contributor, "name"), it) }
}

private const val MAX_TOKENS = 4096

private val PROMPT =
  """
  The user sends one or more photos of one printed book, such as its front cover, its back cover, or the page with its legal notice (copyright, dépôt légal, ISBN, printer). A photo may be rotated.

  Read the book's details from the photos only. Never complete from memory or guess what the photos do not show: leave such a field out of the report. Never write an empty value or a remark in a field; remarks go in doubt.
  Copy names and titles with the spelling printed, but with ordinary capitals: a title or a name printed all in capitals is written as in a sentence.
  - isbn: the ISBN, digits only, wherever it is printed (legal page, back cover, barcode).
  - title: the whole title. Words that continue the title's phrase belong to the title, whatever their print size.
  - subtitle: a separate phrase printed under the title that names the work. A slogan or catchphrase is never a subtitle, and neither is a genre word such as "roman".
  - contributors: the people the front cover or the title page credits for the work: writer, artist, colourist, translator. The writer of a preface, a photographer and people only named in the presentation text are not contributors.
  - publisher: the imprint printed on the front cover or the spine, the house that published this edition. The holder of the © line and an original publisher named on the title page are not the publisher of this edition.
  - collection: the collection or label of the publisher this book belongs to, when printed, often on the back cover or the spine. Never the publisher's own name.
  - series and volume: only for a work in numbered volumes. A collection is not a series.
  - kind: MANGA or BD for a comic; BOOK for everything else, including an illustrated novel whose cover looks like a manga.
  - copyright_year: the year of the © line (the work's first edition).
  - legal_deposit: the dépôt légal as printed (month and year), the date of this printing.
  - publication_year: the year of the dépôt légal, and nothing else. Without a dépôt légal in the photos, leave it out; a © year is not it.
  - language: the language of the text as a two-letter code, such as fr.
  - summary: the presentation text of the back cover, copied as printed, paragraphs kept. A slogan or catchphrase printed above the text is its first paragraph. Leave out the press quotes and the lines that advertise other books or the publisher.

  Answer with the report_edition tool.
  """.trimIndent()

private val TOOL: JsonNode =
  JsonMapper.shared().readTree(
    """
    {
      "name": "report_edition",
      "description": "Report the details read from the photos.",
      "input_schema": {
        "type": "object",
        "properties": {
          "isbn": {
            "type": "string"
          },
          "title": {
            "type": "string"
          },
          "subtitle": {
            "type": "string"
          },
          "contributors": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "name": {
                  "type": "string"
                },
                "role": {
                  "type": "string",
                  "enum": [
                    "WRITER",
                    "ARTIST",
                    "COLOURIST",
                    "TRANSLATOR"
                  ]
                }
              },
              "required": [
                "name",
                "role"
              ]
            }
          },
          "series": {
            "type": "string"
          },
          "volume": {
            "type": "integer"
          },
          "collection": {
            "type": "string"
          },
          "publisher": {
            "type": "string"
          },
          "copyright_year": {
            "type": "integer"
          },
          "legal_deposit": {
            "type": "string"
          },
          "publication_year": {
            "type": "integer"
          },
          "printer": {
            "type": "string"
          },
          "language": {
            "type": "string"
          },
          "summary": {
            "type": "string"
          },
          "page_count": {
            "type": "integer"
          },
          "kind": {
            "type": "string",
            "enum": [
              "BOOK",
              "BD",
              "MANGA"
            ]
          },
          "doubt": {
            "type": "string",
            "description": "Anything you could not read or are unsure of, in one sentence."
          }
        },
        "required": []
      }
    }
    """,
  )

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
