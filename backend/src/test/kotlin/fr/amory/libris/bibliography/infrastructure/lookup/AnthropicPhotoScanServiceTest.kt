package fr.amory.libris.bibliography.infrastructure.lookup

import com.github.tomakehurst.wiremock.WireMockServer
import com.github.tomakehurst.wiremock.core.WireMockConfiguration.options
import fr.amory.libris.bibliography.fixture.MURENA_14_SCANNED
import fr.amory.libris.bibliography.fixture.PhotoScanStubs
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.AfterAll
import org.junit.jupiter.api.AfterEach
import org.junit.jupiter.api.BeforeAll
import org.junit.jupiter.api.Test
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

  private companion object {
    const val MURENA_14 = "9782505145516"
    const val KEY = "a-key"
    const val MODEL = "claude-haiku-5-5"
    val PHOTOS = listOf("one".toByteArray(), "two".toByteArray())
    val TIMEOUT: Duration = ofMillis(200)
    val WARM_UP_TIMEOUT: Duration = ofSeconds(20)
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
