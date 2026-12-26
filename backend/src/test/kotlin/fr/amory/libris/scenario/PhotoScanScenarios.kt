package fr.amory.libris.scenario

import fr.amory.libris.bibliography.fixture.BnfStubs
import fr.amory.libris.bibliography.fixture.InventaireStubs
import fr.amory.libris.bibliography.fixture.OpenLibraryStubs
import fr.amory.libris.bibliography.fixture.PhotoScanStubs
import fr.amory.libris.bibliography.fixture.recordedBytes
import fr.amory.libris.scenario.dsl.Author
import fr.amory.libris.scenario.dsl.Copy
import fr.amory.libris.scenario.dsl.KnownReader
import fr.amory.libris.scenario.dsl.Libris
import fr.amory.libris.scenario.dsl.NOT_FOUND
import fr.amory.libris.scenario.dsl.NewEdition
import fr.amory.libris.scenario.dsl.NewEditionWithoutIsbn
import fr.amory.libris.scenario.dsl.PHOTO_SCAN_UNAVAILABLE
import fr.amory.libris.scenario.dsl.ReaderReading
import fr.amory.libris.scenario.dsl.Reading
import fr.amory.libris.scenario.dsl.Role.VIEWER
import fr.amory.libris.scenario.dsl.SeriesEntry
import fr.amory.libris.scenario.dsl.Sources
import fr.amory.libris.scenario.dsl.Tag
import fr.amory.libris.scenario.dsl.adds
import fr.amory.libris.scenario.dsl.asks
import fr.amory.libris.scenario.dsl.catalogue
import fr.amory.libris.scenario.dsl.details
import fr.amory.libris.scenario.dsl.editionOf
import fr.amory.libris.scenario.dsl.hasAdded
import fr.amory.libris.scenario.dsl.hasSet
import fr.amory.libris.scenario.dsl.hasSetTags
import fr.amory.libris.scenario.dsl.invalid
import fr.amory.libris.scenario.dsl.opens
import fr.amory.libris.scenario.dsl.saves
import fr.amory.libris.scenario.dsl.scans
import io.kotest.matchers.collections.shouldBeEmpty
import io.kotest.matchers.collections.shouldHaveSize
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
  private val inventaire: InventaireStubs,
  private val sources: Sources) {
  private val lea = libris.reader("lea", "Léa")
  private val tom = libris.reader("tom", "Tom")

  @Test
  fun `S1 The photo square shows when Libris can read photos, a Libris given a key`() {
    // When
    val me = lea.visits().value

    // Then
    me.photoScanEnabled shouldBe true
  }

  @Test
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

  @Test
  fun `S10 Libris reads the photos, four photos of 3 MB`() {
    // Given
    photoScanService.reads(MURENA_14)

    // When
    val scan = lea.scans(List(4) { A_PHOTO_OF_3_MB }).value

    // Then
    scan.isbn13 shouldBe MURENA_14
  }

  @Test
  @Disabled("photo-scan")
  fun `S11 A read ISBN Libris holds is answered by the held edition, a copy on a bookshelf the reader belongs to`() {
    // Given
    lea.hasAdded(tom, VIEWER, to = lea.defaultBookshelf)
    val copy = lea.hasAdded(MURENA_14_HELD, to = lea.defaultBookshelf)
    val edition = lea.editionOf(MURENA_14)
    lea.hasSet(Reading(state = "READING", rating = 4), of = edition)
    tom.hasSet(Reading(state = "FINISHED"), of = edition)
    tom.hasSetTags("rome", on = edition)
    photoScanService.reads(MURENA_14)

    // When
    val scan = lea.scans(listOf(A_PHOTO)).value

    // Then
    scan.id shouldBe edition.id
    scan.title shouldBe "Murena, tome 14"
    scan.copies shouldBe listOf(copy)
    scan.myReading shouldBe Reading(state = "READING", rating = 4)
    scan.readings shouldBe listOf(ReaderReading(KnownReader(tom.id, "Tom"), state = "FINISHED"))
    scan.tags shouldBe listOf(Tag("rome", mine = false))
  }

  @Test
  @Disabled("photo-scan")
  fun `S11 A read ISBN Libris holds is answered by the held edition, no copy on the reader's bookshelves`() {
    // Given
    tom.hasAdded(MURENA_14_HELD, to = tom.defaultBookshelf)
    val edition = tom.editionOf(MURENA_14)
    tom.hasSet(Reading(state = "FINISHED", rating = 5), of = edition)
    tom.hasSetTags("rome", on = edition)
    photoScanService.reads(MURENA_14)

    // When
    val scan = lea.scans(listOf(A_PHOTO)).value

    // Then
    scan.id shouldBe edition.id
    scan.title shouldBe "Murena, tome 14"
    scan.copies.shouldBeEmpty()
    scan.myReading.shouldBeNull()
    scan.readings.shouldBeEmpty()
    scan.tags.shouldBeEmpty()
  }

  @Test
  @Disabled("photo-scan")
  fun `S12 A read ISBN Libris does not hold comes with the cover on offer, inventaire_io has a picture`() {
    // Given
    photoScanService.reads(LES_CARNETS_DE_L_APOTHICAIRE_1)
    inventaire.knows(LES_CARNETS_DE_L_APOTHICAIRE_1, A_PICTURE)

    // When
    val scan = lea.scans(listOf(A_PHOTO)).value

    // Then
    scan.title shouldBe "Les Carnets de l'apothicaire"
    scan.covers.map { it.source } shouldBe listOf("inventaire.io")
    sources.wereNotAskedForARecord()
  }

  @Test
  @Disabled("photo-scan")
  fun `S12 A read ISBN Libris does not hold comes with the cover on offer, inventaire_io has none`() {
    // Given
    photoScanService.reads(MURENA_14)
    inventaire.doesNotKnow(MURENA_14)

    // When
    val scan = lea.scans(listOf(A_PHOTO)).value

    // Then
    scan.title shouldBe "À l'ombre de Mithra"
    scan.covers.shouldBeEmpty()
  }

  @Test
  @Disabled("photo-scan")
  fun `S12 A read ISBN Libris does not hold comes with the cover on offer, inventaire_io fails`() {
    // Given
    photoScanService.reads(MURENA_14)
    inventaire.fails()

    // When
    val scan = lea.scans(listOf(A_PHOTO)).value

    // Then
    scan.title shouldBe "À l'ombre de Mithra"
    scan.covers.shouldBeEmpty()
  }

  @Test
  @Disabled("photo-scan")
  fun `S12 A read ISBN Libris does not hold comes with the cover on offer, inventaire_io is late`() {
    // Given
    photoScanService.reads(LES_CARNETS_DE_L_APOTHICAIRE_1)
    inventaire.answersTooLate(LES_CARNETS_DE_L_APOTHICAIRE_1)

    // When
    val scan = lea.scans(listOf(A_PHOTO)).value

    // Then
    scan.title shouldBe "Les Carnets de l'apothicaire"
    scan.covers.shouldBeEmpty()
  }

  @Test
  fun `S14 The photo scan is refused or unavailable, more than four photos`() {
    // When
    val refusal = lea.scans(List(5) { A_PHOTO }).refusal

    // Then
    refusal shouldBe invalid("photos")
    photoScanService.wasNotAsked()
  }

  @Test
  fun `S14 The photo scan is refused or unavailable, no photo`() {
    // When
    val refusal = lea.scans(emptyList()).refusal

    // Then
    refusal shouldBe invalid("photos")
    photoScanService.wasNotAsked()
  }

  @Test
  fun `S14 The photo scan is refused or unavailable, a photo over 3 MB`() {
    // When
    val refusal = lea.scans(listOf(A_PHOTO, A_PHOTO + ByteArray(3_000_000))).refusal

    // Then
    refusal shouldBe invalid("photos")
    photoScanService.wasNotAsked()
  }

  @Test
  fun `S14 The photo scan is refused or unavailable, a file that is no JPEG`() {
    // When
    val refusal = lea.scans(listOf(A_PHOTO, A_PICTURE)).refusal

    // Then
    refusal shouldBe invalid("photos")
    photoScanService.wasNotAsked()
  }

  @Test
  fun `S14 The photo scan is refused or unavailable, the photo scan service failing`() {
    // Given
    photoScanService.fails()

    // When
    val refusal = lea.scans(listOf(A_PHOTO)).refusal

    // Then
    refusal shouldBe PHOTO_SCAN_UNAVAILABLE
  }

  @Test
  fun `S14 The photo scan is refused or unavailable, the photo scan service late`() {
    // Given
    photoScanService.readsTooLate(MURENA_14)

    // When
    val refusal = lea.scans(listOf(A_PHOTO)).refusal

    // Then
    refusal shouldBe PHOTO_SCAN_UNAVAILABLE
  }

  @Test
  fun `S15 An edition without ISBN is added`() {
    // When
    val added = lea.adds(LE_CADEAU_DE_CESAR, to = lea.defaultBookshelf).value

    // Then
    added.bookshelf shouldBe lea.defaultBookshelf
    val edition = lea.catalogue().editions.single()
    edition.id shouldBe added.editionId
    val page = lea.opens(edition).value
    page.isbn13.shouldBeNull()
    page.title shouldBe "Le Cadeau de César"
    page.series shouldBe SeriesEntry("Astérix", 21)
    page.contributions shouldBe setOf(Author("René Goscinny", "WRITER"), Author("Albert Uderzo", "ARTIST"))
    page.coverUrl.shouldBeNull()
    page.copies shouldBe listOf(Copy(added.id, added.bookshelf))
  }

  @Test
  fun `S16 Two books without ISBN are two editions`() {
    // Given
    val held = lea.adds(LE_CADEAU_DE_CESAR, to = lea.defaultBookshelf).value

    // When
    val added = lea.adds(LE_CADEAU_DE_CESAR, to = lea.defaultBookshelf).value

    // Then
    val editions = lea.catalogue().editions
    editions shouldHaveSize 2
    val first = editions.single { it.id == held.editionId }
    val second = editions.single { it.id == added.editionId }
    lea.saves(second, LE_CADEAU_DE_CESAR.details.copy(title = "Le Cadeau de César, 1974"))
    lea.opens(second).value.title shouldBe "Le Cadeau de César, 1974"
    lea.opens(first).value.title shouldBe "Le Cadeau de César"
  }

  private companion object {
    const val MURENA_14 = "9782505145516"
    val LE_CADEAU_DE_CESAR = NewEditionWithoutIsbn(
      kind = "BD",
      title = "Le Cadeau de César",
      contributions = listOf(Author("René Goscinny", "WRITER"), Author("Albert Uderzo", "ARTIST")),
      series = SeriesEntry("Astérix", 21),
      publisher = "Dargaud",
      publicationYear = 1974,
    )
    val MURENA_14_HELD = NewEdition(isbn13 = MURENA_14, kind = "BD", title = "Murena, tome 14")
    const val LES_CARNETS_DE_L_APOTHICAIRE_1 = "9782371023376"
    val A_PHOTO = recordedBytes("covers/tall.jpg")
    val A_PHOTO_OF_3_MB = A_PHOTO + ByteArray(3_000_000 - A_PHOTO.size)
    val A_PICTURE = recordedBytes("covers/small.webp")
  }
}

@ScenarioTest
@TestPropertySource(properties = ["LIBRIS_PHOTO_SCAN_KEY="])
class PhotoScanWithoutKeyScenarios @Autowired constructor(
  libris: Libris,
  private val photoScanService: PhotoScanStubs) {
  private val lea = libris.reader("lea", "Léa")

  @Test
  fun `S1 The photo square shows when Libris can read photos, a Libris given no key`() {
    // When
    val me = lea.visits().value

    // Then
    me.photoScanEnabled shouldBe false
  }

  @Test
  fun `S14 The photo scan is refused or unavailable, a Libris with no key`() {
    // When
    val refusal = lea.scans(listOf(A_PHOTO)).refusal

    // Then
    refusal shouldBe NOT_FOUND
    photoScanService.wasNotAsked()
  }

  private companion object {
    val A_PHOTO = recordedBytes("covers/tall.jpg")
  }
}
