package fr.amory.libris.bibliography.infrastructure.lookup

import com.github.tomakehurst.wiremock.WireMockServer
import com.github.tomakehurst.wiremock.core.WireMockConfiguration.options
import fr.amory.libris.bibliography.fixture.LeslibrairesStubs
import fr.amory.libris.bibliography.fixture.isbnOf
import fr.amory.libris.bibliography.fixture.recordedBytes
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.AfterAll
import org.junit.jupiter.api.AfterEach
import org.junit.jupiter.api.BeforeAll
import org.junit.jupiter.api.Test
import java.time.Duration
import java.time.Duration.ofSeconds

class LeslibrairesSourceTest {
  private val source = LeslibrairesSource(server.baseUrl(), TIMEOUT)

  @AfterEach
  fun forgetTheStubs() {
    server.resetAll()
  }

  @Test
  fun `the picture of an ISBN's page is fetched with the media type it was served with`() {
    // Given
    leslibraires.hasPage(LES_NERONIA, SMALL_WEBP)

    // When
    val cover = source.coverFor(isbnOf(LES_NERONIA))

    // Then
    cover.shouldNotBeNull()
    cover.mediaType shouldBe "image/webp"
    cover.bytes shouldBe SMALL_WEBP
  }

  private companion object {
    val TIMEOUT: Duration = ofSeconds(5)
    const val LES_NERONIA = "9782505125990"
    val SMALL_WEBP = recordedBytes("covers/small.webp")
    val server = WireMockServer(options().dynamicPort())
    val leslibraires = LeslibrairesStubs(server)

    @BeforeAll
    @JvmStatic
    fun startWireMock() {
      server.start()
    }

    @AfterAll
    @JvmStatic
    fun stopWireMock() {
      server.stop()
    }
  }
}
