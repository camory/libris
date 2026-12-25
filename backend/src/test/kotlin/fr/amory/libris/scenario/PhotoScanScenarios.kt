package fr.amory.libris.scenario

import fr.amory.libris.bibliography.fixture.BnfStubs
import fr.amory.libris.bibliography.fixture.OpenLibraryStubs
import fr.amory.libris.bibliography.fixture.PhotoScanStubs
import fr.amory.libris.bibliography.fixture.recordedBytes
import fr.amory.libris.scenario.dsl.Author
import fr.amory.libris.scenario.dsl.Libris
import fr.amory.libris.scenario.dsl.NOT_FOUND
import fr.amory.libris.scenario.dsl.SeriesEntry
import fr.amory.libris.scenario.dsl.Sources
import fr.amory.libris.scenario.dsl.asks
import fr.amory.libris.scenario.dsl.scans
import io.kotest.matchers.nulls.shouldBeNull
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Disabled
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.test.context.TestPropertySource

@ScenarioTest
@TestPropertySource(properties = ["LIBRIS_PHOTO_SCAN_KEY=a-key"])
class PhotoScanScenarios @Autowired constructor(
  libris: Libris,
  private val photoScanService: PhotoScanStubs,
  private val bnf: BnfStubs,
  private val openLibrary: OpenLibraryStubs,
  private val sources: Sources) {
  private val lea = libris.reader("lea", "Léa")

  @Test
  @Disabled("photo-scan")
  fun `S1 The photo square shows when Libris can read photos, a Libris given a key`() {
    // When
    val me = lea.visits().value

    // Then
    me.photoScanEnabled shouldBe true
  }

  @Test
  @Disabled("photo-scan")
  fun `S10 Libris reads the photos`() {
    // Given
    photoScanService.reads(MURENA_14)
    bnf.doesNotKnow(MURENA_14)
    openLibrary.doesNotKnow(MURENA_14)

    // When
    val scan = lea.scans(listOf(A_PHOTO, A_PHOTO, A_PHOTO)).value

    // Then
    scan.id.shouldBeNull()
    scan.isbn13 shouldBe MURENA_14
    scan.kind shouldBe "BD"
    scan.title shouldBe "À l'ombre de Mithra"
    scan.contributions shouldBe setOf(Author("Jean Dufaux", "WRITER"), Author("Jérémy", "ARTIST"))
    scan.series shouldBe SeriesEntry("Murena", 14)
    scan.publisher shouldBe "Dargaud"
    scan.publicationYear shouldBe 2026
    scan.language shouldBe "fr"
    scan.pageCount.shouldBeNull()
    sources.wereNotAskedForARecord()
    lea.asks(MURENA_14).refusal shouldBe NOT_FOUND
  }

  private companion object {
    const val MURENA_14 = "9782505145516"
    val A_PHOTO = recordedBytes("covers/tall.jpg")
  }
}

@ScenarioTest
@TestPropertySource(properties = ["LIBRIS_PHOTO_SCAN_KEY="])
class PhotoScanWithoutKeyScenarios @Autowired constructor(libris: Libris) {
  private val lea = libris.reader("lea", "Léa")

  @Test
  @Disabled("photo-scan")
  fun `S1 The photo square shows when Libris can read photos, a Libris given no key`() {
    // When
    val me = lea.visits().value

    // Then
    me.photoScanEnabled shouldBe false
  }
}
