package fr.amory.libris.bibliography.infrastructure.lookup

import com.github.tomakehurst.wiremock.WireMockServer
import com.github.tomakehurst.wiremock.core.WireMockConfiguration.options
import com.github.tomakehurst.wiremock.http.RequestMethod.POST
import fr.amory.libris.bibliography.fixture.MURENA_14_SCANNED
import fr.amory.libris.bibliography.fixture.PhotoScanStubs
import fr.amory.libris.bibliography.fixture.recorded
import io.kotest.matchers.shouldBe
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

  private companion object {
    const val MURENA_14 = "9782505145516"
    const val KEY = "a-key"
    const val MODEL = "claude-haiku-5-5"
    val PHOTOS = listOf("one".toByteArray(), "two".toByteArray())
    val TIMEOUT: Duration = ofMillis(200)
    val WARM_UP_TIMEOUT: Duration = ofSeconds(20)
    val JSON: JsonMapper = JsonMapper.builder().build()
    val server = WireMockServer(options().dynamicPort())
    val photoScanService = PhotoScanStubs(server)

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
