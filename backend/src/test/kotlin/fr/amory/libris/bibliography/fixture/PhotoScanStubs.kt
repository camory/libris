package fr.amory.libris.bibliography.fixture

import com.github.tomakehurst.wiremock.WireMockServer
import com.github.tomakehurst.wiremock.client.WireMock.anyRequestedFor
import com.github.tomakehurst.wiremock.client.WireMock.anyUrl
import com.github.tomakehurst.wiremock.client.WireMock.okJson
import com.github.tomakehurst.wiremock.client.WireMock.post
import com.github.tomakehurst.wiremock.client.WireMock.serverError
import com.github.tomakehurst.wiremock.client.WireMock.urlPathEqualTo

class PhotoScanStubs(private val server: WireMockServer) {
  fun reads(isbn: String) {
    server.stubFor(post(urlPathEqualTo(MESSAGES)).willReturn(okJson(recorded("photo-scan/$isbn.json"))))
  }

  fun readsTooLate(isbn: String) {
    server.stubFor(
      post(urlPathEqualTo(MESSAGES)).willReturn(okJson(recorded("photo-scan/$isbn.json")).withFixedDelay(LATE)),
    )
  }

  fun fails() {
    server.stubFor(post(urlPathEqualTo(MESSAGES)).willReturn(serverError()))
  }

  fun wasNotAsked() {
    server.verify(0, anyRequestedFor(anyUrl()))
  }

  fun answers(body: String) {
    server.stubFor(post(urlPathEqualTo(MESSAGES)).willReturn(okJson(body)))
  }

  private companion object {
    const val MESSAGES = "/v1/messages"
    const val LATE = 2_000
  }
}
