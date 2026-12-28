package fr.amory.libris.bibliography.infrastructure.lookup

import com.github.tomakehurst.wiremock.WireMockServer
import com.github.tomakehurst.wiremock.core.WireMockConfiguration.options
import fr.amory.libris.bibliography.fixture.LeslibrairesStubs
import fr.amory.libris.bibliography.fixture.isbnOf
import fr.amory.libris.bibliography.fixture.recordedBytes
import fr.amory.libris.fixture.MutableClock
import io.kotest.matchers.nulls.shouldBeNull
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.AfterAll
import org.junit.jupiter.api.AfterEach
import org.junit.jupiter.api.BeforeAll
import org.junit.jupiter.api.Test
import java.time.Duration
import java.time.Duration.ofMillis
import java.time.Duration.ofSeconds

class LeslibrairesSourceTest {
  private val source = LeslibrairesSource(server.baseUrl(), TIMEOUT, WITHOUT_WAITING)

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

  @Test
  fun `the page is asked by its ISBN, its redirect followed, then the picture at the address it gives`() {
    // Given
    leslibraires.hasPage(LES_NERONIA, SMALL_WEBP)

    // When
    source.coverFor(isbnOf(LES_NERONIA))

    // Then
    server.allServeEvents.reversed().map { it.request.url } shouldBe listOf(
      "/article/9782505125990",
      "/livre/9782505125990",
      "/_z8ysr8Kotioyro4trJStHJncg30b-brvfjDyn_JBpk/s:800:800/MTUxMzEyOTg.webp",
    )
  }

  @Test
  fun `an ISBN leslibraires fr does not know gives no cover`() {
    // Given
    leslibraires.doesNotKnow(LES_NERONIA)

    // When
    val cover = source.coverFor(isbnOf(LES_NERONIA))

    // Then
    cover.shouldBeNull()
  }

  @Test
  fun `the page of another ISBN that links to the one asked gives no cover`() {
    // Given
    leslibraires.hasThePageOfAnotherIsbnLinkingTo(LES_NERONIA, SMALL_WEBP)

    // When
    val cover = source.coverFor(isbnOf(LES_NERONIA))

    // Then
    cover.shouldBeNull()
  }

  @Test
  fun `a page over five megabytes gives no cover`() {
    // Given
    leslibraires.hasPagePaddedTo(LES_NERONIA, SMALL_WEBP, FIVE_MEGABYTES + 1)
    val source = LeslibrairesSource(server.baseUrl(), WARM_UP_TIMEOUT, WITHOUT_WAITING)

    // When
    val cover = source.coverFor(isbnOf(LES_NERONIA))

    // Then
    cover.shouldBeNull()
  }

  @Test
  fun `a page whose body is still coming past the timeout gives no cover`() {
    // Given
    leslibraires.hasPageDribbledOver(LES_NERONIA, SMALL_WEBP, A_SECOND)

    // When
    val cover = source.coverFor(isbnOf(LES_NERONIA))

    // Then
    cover.shouldBeNull()
  }

  @Test
  fun `the second page waits for the pace, no picture does`() {
    // Given
    leslibraires.hasPage(LES_NERONIA, SMALL_WEBP)
    val waits = mutableListOf<Duration>()
    val pagesAskedAtEachWait = mutableListOf<Int>()
    val pace =
      PagePace(MutableClock()) {
        waits += it
        pagesAskedAtEachWait += leslibraires.pageRequests(LES_NERONIA)
      }
    val source = LeslibrairesSource(server.baseUrl(), TIMEOUT, pace)

    // When
    repeat(2) { source.coverFor(isbnOf(LES_NERONIA)) }

    // Then
    waits shouldBe listOf(ofSeconds(5))
    pagesAskedAtEachWait shouldBe listOf(1)
  }

  @Test
  fun `each new ask of a page the site refuses waits for the pace`() {
    // Given
    leslibraires.refuses()
    val waits = mutableListOf<Duration>()
    val pagesAskedAtEachWait = mutableListOf<Int>()
    val pace =
      PagePace(MutableClock()) {
        waits += it
        pagesAskedAtEachWait += leslibraires.pageRequests(LES_NERONIA)
      }
    val source = LeslibrairesSource(server.baseUrl(), TIMEOUT, pace)

    // When
    source.coverFor(isbnOf(LES_NERONIA))

    // Then
    waits shouldBe List(4) { ofSeconds(5) }
    pagesAskedAtEachWait shouldBe listOf(1, 2, 3, 4)
  }

  @Test
  fun `a picture refused gives no cover, and neither it nor its page is asked again`() {
    // Given
    leslibraires.hasPageButThePictureIsRefused(LES_NERONIA)

    // When
    val cover = source.coverFor(isbnOf(LES_NERONIA))

    // Then
    cover.shouldBeNull()
    leslibraires.pageRequests(LES_NERONIA) shouldBe 1
    leslibraires.pictureRequests() shouldBe 1
  }

  @Test
  fun `a page still coming past the timeout is asked once`() {
    // Given
    leslibraires.hasPageDribbledOver(LES_NERONIA, SMALL_WEBP, A_SECOND)

    // When
    source.coverFor(isbnOf(LES_NERONIA))

    // Then
    leslibraires.pageRequests(LES_NERONIA) shouldBe 1
  }

  private companion object {
    val server = WireMockServer(options().dynamicPort())
    val TIMEOUT: Duration = ofMillis(200)
    val WITHOUT_WAITING = PagePace(MutableClock()) {}
    val leslibraires = LeslibrairesStubs(server)
    const val LES_NERONIA = "9782505125990"
    val SMALL_WEBP = recordedBytes("covers/small.webp")
    const val FIVE_MEGABYTES = 5 * 1024 * 1024
    val WARM_UP_TIMEOUT: Duration = ofSeconds(20)
    const val A_SECOND = 1_000

    @BeforeAll
    @JvmStatic
    fun startWireMock() {
      server.start()
      leslibraires.hasPage(LES_NERONIA, SMALL_WEBP)
      LeslibrairesSource(server.baseUrl(), WARM_UP_TIMEOUT, WITHOUT_WAITING).coverFor(isbnOf(LES_NERONIA))
      server.resetAll()
    }

    @AfterAll
    @JvmStatic
    fun stopWireMock() {
      server.stop()
    }
  }
}
