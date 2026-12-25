package fr.amory.libris.bibliography.fixture

import com.github.tomakehurst.wiremock.WireMockServer
import com.github.tomakehurst.wiremock.client.WireMock.okJson
import com.github.tomakehurst.wiremock.client.WireMock.post
import com.github.tomakehurst.wiremock.client.WireMock.urlPathEqualTo

class PhotoScanStubs(private val server: WireMockServer) {
  fun reads(isbn: String) {
    server.stubFor(post(urlPathEqualTo(MESSAGES)).willReturn(okJson(recorded("photo-scan/$isbn.json"))))
  }

  private companion object {
    const val MESSAGES = "/v1/messages"
  }
}
