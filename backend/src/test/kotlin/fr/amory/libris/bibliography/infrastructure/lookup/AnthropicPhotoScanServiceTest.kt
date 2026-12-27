package fr.amory.libris.bibliography.infrastructure.lookup

import com.github.tomakehurst.wiremock.WireMockServer
import com.github.tomakehurst.wiremock.client.WireMock.okJson
import com.github.tomakehurst.wiremock.client.WireMock.post
import com.github.tomakehurst.wiremock.client.WireMock.urlPathEqualTo
import com.github.tomakehurst.wiremock.core.WireMockConfiguration.options
import com.github.tomakehurst.wiremock.http.RequestMethod.POST
import fr.amory.libris.bibliography.domain.Contribution
import fr.amory.libris.bibliography.domain.ContributionRole.ARTIST
import fr.amory.libris.bibliography.domain.ContributionRole.TRANSLATOR
import fr.amory.libris.bibliography.domain.ContributionRole.WRITER
import fr.amory.libris.bibliography.domain.Kind.BOOK
import fr.amory.libris.bibliography.domain.Language
import fr.amory.libris.bibliography.domain.SeriesEntry
import fr.amory.libris.bibliography.fixture.MURENA_14_SCANNED
import fr.amory.libris.bibliography.fixture.PhotoScanStubs
import fr.amory.libris.bibliography.fixture.isbnOf
import fr.amory.libris.bibliography.fixture.recorded
import io.kotest.matchers.collections.shouldContainExactlyInAnyOrder
import io.kotest.matchers.nulls.shouldBeNull
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import io.kotest.matchers.string.shouldStartWith
import org.junit.jupiter.api.AfterAll
import org.junit.jupiter.api.AfterEach
import org.junit.jupiter.api.BeforeAll
import org.junit.jupiter.api.Test
import tools.jackson.databind.json.JsonMapper
import java.time.Duration
import java.time.Duration.ofMillis
import java.time.Duration.ofSeconds

class AnthropicPhotoScanServiceTest {
  private val service = AnthropicPhotoScanService(server.baseUrl(), KEY, MODEL, TIMEOUT)

  @AfterEach
  fun forgetTheStubs() {
    server.resetAll()
  }

  @Test
  fun `the photos of Murena 14 read as its edition`() {
    // Given
    photoScanService.reads(MURENA_14)

    // When
    val preview = service.previewIn(PHOTOS)

    // Then
    preview shouldBe MURENA_14_SCANNED
  }

  @Test
  fun `the photos are sent in the request as measured`() {
    // Given
    photoScanService.reads(MURENA_14)

    // When
    service.previewIn(PHOTOS)

    // Then
    val request = server.allServeEvents.map { it.request }.single()
    request.method shouldBe POST
    request.url shouldBe "/v1/messages"
    request.getHeader("x-api-key") shouldBe KEY
    request.getHeader("anthropic-version") shouldBe "2023-06-01"
    request.getHeader("Content-Type") shouldBe "application/json"
    JSON.readTree(request.bodyAsString) shouldBe JSON.readTree(recorded("photo-scan/request.json"))
  }

  @Test
  fun `the photos are sent to the model given`() {
    // Given
    photoScanService.reads(MURENA_14)
    val anotherModel = AnthropicPhotoScanService(server.baseUrl(), KEY, "another-model", TIMEOUT)

    // When
    anotherModel.previewIn(PHOTOS)

    // Then
    val request = server.allServeEvents.map { it.request }.single()
    JSON.readTree(request.bodyAsString).path("model").asString() shouldBe "another-model"
  }

  @Test
  fun `a report that follows a text block is read`() {
    // Given
    photoScanService.reads(LES_CARNETS_DE_L_APOTHICAIRE_1)

    // When
    val preview = service.previewIn(PHOTOS)

    // Then
    preview.shouldNotBeNull()
    preview.kind shouldBe BOOK
    preview.isbn shouldBe isbnOf(LES_CARNETS_DE_L_APOTHICAIRE_1)
    preview.contributions.toList() shouldContainExactlyInAnyOrder listOf(
      Contribution("Hyuganatsu", WRITER),
      Contribution("Touko Shino", ARTIST),
      Contribution("Laureline Chaplain", TRANSLATOR),
      Contribution("Ombeline Marchon", TRANSLATOR),
    )
    preview.publisher shouldBe "Lumen"
    preview.language shouldBe Language("fr")
    preview.summary shouldStartWith "Une jeune apothicaire face aux arcanes du pouvoir impérial\n\nÀ dix-sept ans"
    preview.publicationYear.shouldBeNull()
  }

  @Test
  fun `a photo scan service that fails reads nothing`() {
    // Given
    photoScanService.fails()

    // When
    val preview = service.previewIn(PHOTOS)

    // Then
    preview.shouldBeNull()
  }

  @Test
  fun `a photo scan service that answers past the timeout reads nothing`() {
    // Given
    photoScanService.readsTooLate(MURENA_14)

    // When
    val preview = service.previewIn(PHOTOS)

    // Then
    preview.shouldBeNull()
  }

  @Test
  fun `an answer with no report reads nothing`() {
    // Given
    server.stubFor(
      post(urlPathEqualTo("/v1/messages"))
        .willReturn(okJson("""{"content":[{"type":"text","text":"I cannot read these photos."}]}""")),
    )

    // When
    val preview = service.previewIn(PHOTOS)

    // Then
    preview.shouldBeNull()
  }

  @Test
  fun `a report whose kind is none of Libris's reads no kind and the rest`() {
    // Given
    photoScanService.answers(recordedWith(MURENA_14, "\"kind\":\"BD\"", "\"kind\":\"COMIC\""))

    // When
    val preview = service.previewIn(PHOTOS)

    // Then
    preview.shouldNotBeNull()
    preview.kind.shouldBeNull()
    preview.isbn shouldBe isbnOf(MURENA_14)
    preview.publisher shouldBe "Dargaud"
  }

  @Test
  fun `a report whose language is no two-letter code reads no language and the rest`() {
    // Given
    photoScanService.answers(recordedWith(MURENA_14, "\"language\":\"fr\"", "\"language\":\"French\""))

    // When
    val preview = service.previewIn(PHOTOS)

    // Then
    preview.shouldNotBeNull()
    preview.language.shouldBeNull()
    preview.isbn shouldBe isbnOf(MURENA_14)
    preview.publisher shouldBe "Dargaud"
  }

  @Test
  fun `a report whose language is in capitals reads no language and the rest`() {
    // Given
    photoScanService.answers(recordedWith(MURENA_14, "\"language\":\"fr\"", "\"language\":\"FR\""))

    // When
    val preview = service.previewIn(PHOTOS)

    // Then
    preview.shouldNotBeNull()
    preview.language.shouldBeNull()
    preview.isbn shouldBe isbnOf(MURENA_14)
    preview.publisher shouldBe "Dargaud"
  }

  @Test
  fun `a contributor whose role is none of Libris's is not read and the rest is`() {
    // Given
    photoScanService.answers(recordedWith(MURENA_14, "\"role\":\"ARTIST\"", "\"role\":\"INKER\""))

    // When
    val preview = service.previewIn(PHOTOS)

    // Then
    preview.shouldNotBeNull()
    preview.contributions.toList() shouldBe listOf(Contribution("Jean Dufaux", WRITER))
    preview.isbn shouldBe isbnOf(MURENA_14)
  }

  @Test
  fun `a number read as the text null is not read and the rest is`() {
    // Given
    photoScanService.answers(recordedWith(MURENA_14, "\"publication_year\":2026", "\"publication_year\":\"null\""))

    // When
    val preview = service.previewIn(PHOTOS)

    // Then
    preview.shouldNotBeNull()
    preview.publicationYear.shouldBeNull()
    preview.isbn shouldBe isbnOf(MURENA_14)
    preview.publisher shouldBe "Dargaud"
  }

  @Test
  fun `an ISBN read as ten digits with the check digit X reads as its ISBN-13`() {
    // Given
    photoScanService.answers(
      recordedWith(LES_CARNETS_DE_L_APOTHICAIRE_1, "\"isbn\":\"9782371023376\"", "\"isbn\":\"237102337X\""),
    )

    // When
    val preview = service.previewIn(PHOTOS)

    // Then
    preview.shouldNotBeNull()
    preview.isbn shouldBe isbnOf("9782371023376")
  }

  @Test
  fun `an ISBN of thirteen digits with a wrong check digit is not read and the rest is`() {
    // Given
    photoScanService.answers(recordedWith(MURENA_14, "\"isbn\":\"9782505145516\"", "\"isbn\":\"9782505145517\""))

    // When
    val preview = service.previewIn(PHOTOS)

    // Then
    preview.shouldNotBeNull()
    preview.isbn.shouldBeNull()
    preview.title shouldBe "À l'ombre de Mithra"
    preview.publisher shouldBe "Dargaud"
  }

  @Test
  fun `a volume number read with no series reads the title as series`() {
    // Given
    photoScanService.reads(LES_CARNETS_DE_L_APOTHICAIRE_1)

    // When
    val preview = service.previewIn(PHOTOS)

    // Then
    preview.shouldNotBeNull()
    preview.series shouldBe SeriesEntry("Les Carnets de l'apothicaire", 1)
    preview.title shouldBe "Les Carnets de l'apothicaire"
  }

  @Test
  fun `a surname read alone is answered alone`() {
    // Given
    photoScanService.answers(
      recordedWith(LES_CARNETS_DE_L_APOTHICAIRE_1, "\"Ombeline Marchon\"", "\"Chaplain\""),
    )

    // When
    val preview = service.previewIn(PHOTOS)

    // Then
    preview.shouldNotBeNull()
    preview.contributions.toList() shouldContainExactlyInAnyOrder listOf(
      Contribution("Hyuganatsu", WRITER),
      Contribution("Touko Shino", ARTIST),
      Contribution("Laureline Chaplain", TRANSLATOR),
      Contribution("Chaplain", TRANSLATOR),
    )
  }

  private fun recordedWith(isbn: String, value: String, replacement: String) =
    recorded("photo-scan/$isbn.json")
      .also { check(value in it) { "no $value in the recording of $isbn" } }
      .replace(value, replacement)

  private companion object {
    const val KEY = "a-key"
    const val MODEL = "claude-haiku-5-5"
    const val MURENA_14 = "9782505145516"
    const val LES_CARNETS_DE_L_APOTHICAIRE_1 = "9782371023376"
    val server = WireMockServer(options().dynamicPort())
    val TIMEOUT: Duration = ofMillis(200)
    val photoScanService = PhotoScanStubs(server)
    val PHOTOS = listOf("one".toByteArray(), "two".toByteArray())
    val JSON: JsonMapper = JsonMapper.builder().build()
    val WARM_UP_TIMEOUT: Duration = ofSeconds(20)

    @BeforeAll
    @JvmStatic
    fun startWireMock() {
      server.start()
      photoScanService.reads(MURENA_14)
      AnthropicPhotoScanService(server.baseUrl(), KEY, MODEL, WARM_UP_TIMEOUT).previewIn(PHOTOS)
      server.resetAll()
    }

    @AfterAll
    @JvmStatic
    fun stopWireMock() {
      server.stop()
    }
  }
}
