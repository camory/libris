package fr.amory.libris.bibliography.fixture

import com.github.tomakehurst.wiremock.WireMockServer
import com.github.tomakehurst.wiremock.client.ResponseDefinitionBuilder
import com.github.tomakehurst.wiremock.client.WireMock.get
import com.github.tomakehurst.wiremock.client.WireMock.getRequestedFor
import com.github.tomakehurst.wiremock.client.WireMock.notFound
import com.github.tomakehurst.wiremock.client.WireMock.ok
import com.github.tomakehurst.wiremock.client.WireMock.permanentRedirect
import com.github.tomakehurst.wiremock.client.WireMock.serverError
import com.github.tomakehurst.wiremock.client.WireMock.serviceUnavailable
import com.github.tomakehurst.wiremock.client.WireMock.urlPathEqualTo
import com.github.tomakehurst.wiremock.client.WireMock.urlPathMatching
import com.github.tomakehurst.wiremock.stubbing.Scenario.STARTED

class LeslibrairesStubs(private val server: WireMockServer) {
  fun hasPage(isbn: String, picture: ByteArray) {
    pageAnswers(isbn, pageOf(isbn))
    pictureAnswers(picture)
  }

  fun hasThePageOfAnotherIsbn(isbn: String, picture: ByteArray) {
    pageAnswers(isbn, pageOfAnotherIsbnThan(isbn))
    pictureAnswers(picture)
  }

  fun hasThePageOfAnotherIsbnLinkingTo(isbn: String, picture: ByteArray) {
    val link = """<a href="${pagePath(isbn)}">$isbn</a>"""
    pageAnswers(isbn, pageOfAnotherIsbnThan(isbn).replace("</section>", "$link</section>"))
    pictureAnswers(picture)
  }

  fun hasPagePaddedTo(isbn: String, picture: ByteArray, size: Int) {
    pageAnswers(isbn, pageOf(isbn).padEnd(size))
    pictureAnswers(picture)
  }

  fun hasPageDribbledOver(isbn: String, picture: ByteArray, durationMillis: Int) {
    pageAnswersWith(isbn, html(pageOf(isbn)).withChunkedDribbleDelay(DRIBBLE_CHUNKS, durationMillis))
    pictureAnswers(picture)
  }

  fun hasPageWithoutPicture(isbn: String) {
    pageAnswers(isbn, pageOf(isbn).replace(PICTURE_LINE, ""))
  }

  fun hasPageButThePictureIsRefused(isbn: String) {
    pageAnswers(isbn, pageOf(isbn))
    pictureAnswersWith(serviceUnavailable())
  }

  fun doesNotKnow(isbn: String) {
    server.stubFor(get(urlPathEqualTo(articlePath(isbn))).willReturn(notFound()))
  }

  fun fails() {
    server.stubFor(get(urlPathMatching("/article/.+")).willReturn(serverError()))
  }

  fun refuses() {
    server.stubFor(get(urlPathMatching("/article/.+")).willReturn(serviceUnavailable()))
  }

  fun refusesThenHasPage(isbn: String, times: Int, picture: ByteArray) {
    (0 until times).forEach { refusals ->
      server.stubFor(
        get(urlPathEqualTo(articlePath(isbn)))
          .inScenario(isbn)
          .whenScenarioStateIs(stateAfter(refusals))
          .willSetStateTo(stateAfter(refusals + 1))
          .willReturn(serviceUnavailable()),
      )
    }
    server.stubFor(
      get(urlPathEqualTo(articlePath(isbn)))
        .inScenario(isbn)
        .whenScenarioStateIs(stateAfter(times))
        .willReturn(permanentRedirect(pagePath(isbn))),
    )
    server.stubFor(get(urlPathEqualTo(pagePath(isbn))).willReturn(html(pageOf(isbn))))
    pictureAnswers(picture)
  }

  fun pageRequests(isbn: String): Int =
    server.findAll(getRequestedFor(urlPathEqualTo(articlePath(isbn)))).size

  fun pictureRequests(): Int =
    server.findAll(getRequestedFor(urlPathMatching(PICTURE_PATH))).size

  private fun pageAnswers(isbn: String, page: String) {
    pageAnswersWith(isbn, html(page))
  }

  private fun pageAnswersWith(isbn: String, answer: ResponseDefinitionBuilder) {
    server.stubFor(get(urlPathEqualTo(articlePath(isbn))).willReturn(permanentRedirect(pagePath(isbn))))
    server.stubFor(get(urlPathEqualTo(pagePath(isbn))).willReturn(answer))
  }

  private fun html(page: String): ResponseDefinitionBuilder =
    ok().withHeader("Content-Type", "text/html; charset=utf-8").withBody(page)

  private fun pictureAnswers(picture: ByteArray) {
    pictureAnswersWith(ok().withHeader("Content-Type", "image/webp").withBody(picture))
  }

  private fun pictureAnswersWith(answer: ResponseDefinitionBuilder) {
    server.stubFor(get(urlPathMatching(PICTURE_PATH)).willReturn(answer))
  }

  private fun pageOf(isbn: String): String =
    recorded("leslibraires/$isbn.html").replace(PICTURES_HOST, "//localhost:${server.port()}")

  private fun pageOfAnotherIsbnThan(isbn: String): String =
    pageOf(isbn).replace(isbn, ANOTHER_ISBN)

  private fun stateAfter(refusals: Int) =
    if (refusals == 0) STARTED else "refused $refusals"

  private fun articlePath(isbn: String) =
    "/article/$isbn"

  private fun pagePath(isbn: String) =
    "/livre/$isbn"

  private companion object {
    const val PICTURES_HOST = "//leslibraires.b-cdn.net"
    const val PICTURE_PATH = "/[^/]+/s:800:800/.+"
    const val ANOTHER_ISBN = "9782723488525"
    const val DRIBBLE_CHUNKS = 10
    val PICTURE_LINE = Regex("""\s*<img[^>]*itemprop="image"[^>]*>""")
  }
}
