package fr.amory.libris.bibliography.application.photoscan

import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.Held
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.NoPhoto
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.NoPhotoScan
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.NotAJpeg
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.PhotoScanUnavailable
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.PhotoTooLarge
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.Scanned
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.TooManyPhotos
import fr.amory.libris.bibliography.domain.Contribution
import fr.amory.libris.bibliography.domain.ContributionRole.ARTIST
import fr.amory.libris.bibliography.domain.ContributionRole.WRITER
import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind.BD
import fr.amory.libris.bibliography.domain.SeriesEntry
import fr.amory.libris.bibliography.domain.cover.CoverName
import fr.amory.libris.bibliography.domain.cover.CoverSource.INVENTAIRE
import fr.amory.libris.bibliography.domain.edition.Edition
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.domain.lookup.CoverCandidate
import fr.amory.libris.bibliography.domain.lookup.EditionPreview
import fr.amory.libris.bibliography.domain.photoscan.ScannedPreview
import fr.amory.libris.bibliography.domain.series.Series
import fr.amory.libris.bibliography.domain.series.SeriesId
import fr.amory.libris.bibliography.domain.series.SeriesVolume
import fr.amory.libris.bibliography.fixture.CoverLookupAnswering
import fr.amory.libris.bibliography.fixture.EditionsInMemory
import fr.amory.libris.bibliography.fixture.MURENA_14_SCANNED
import fr.amory.libris.bibliography.fixture.PhotoScanServiceAnswering
import fr.amory.libris.bibliography.fixture.SeriesInMemory
import fr.amory.libris.bibliography.fixture.isbnOf
import io.kotest.matchers.shouldBe
import io.kotest.matchers.types.shouldBeInstanceOf
import org.junit.jupiter.api.Test

class ScanPhotosTest {
  private val editions = EditionsInMemory()
  private val seriesRepository = SeriesInMemory()

  @Test
  fun `a Libris with no photo scan service has no photo scan`() {
    // Given
    val scanPhotos = ScanPhotos(null, editions, seriesRepository, CoverLookupAnswering(null))

    // When / Then
    scanPhotos(listOf(A_PHOTO, ANOTHER_PHOTO)) shouldBe NoPhotoScan
  }

  @Test
  fun `a photo scan service that failed leaves the photo scan unavailable`() {
    // Given
    val scanPhotos = ScanPhotos(PhotoScanServiceAnswering(null), editions, seriesRepository, CoverLookupAnswering(null))

    // When / Then
    scanPhotos(listOf(A_PHOTO)) shouldBe PhotoScanUnavailable
  }

  @Test
  fun `the photos are answered with what the photo scan service read from them`() {
    // Given
    val photoScanService = PhotoScanServiceAnswering(MURENA_14_SCANNED)
    val scanPhotos = ScanPhotos(photoScanService, editions, seriesRepository, CoverLookupAnswering(null))

    // When
    val result = scanPhotos(listOf(A_PHOTO, ANOTHER_PHOTO))

    // Then
    result shouldBe Scanned(MURENA_14_SCANNED, null)
    photoScanService.asked shouldBe listOf(listOf(A_PHOTO, ANOTHER_PHOTO))
  }

  @Test
  fun `more than four photos are refused, the photo scan service not asked`() {
    // Given
    val photoScanService = PhotoScanServiceAnswering(MURENA_14_SCANNED)
    val scanPhotos = ScanPhotos(photoScanService, editions, seriesRepository, CoverLookupAnswering(null))

    // When
    val result = scanPhotos(List(5) { A_PHOTO })

    // Then
    result shouldBe TooManyPhotos
    photoScanService.asked shouldBe emptyList()
  }

  @Test
  fun `four photos are asked of the photo scan service`() {
    // Given
    val photoScanService = PhotoScanServiceAnswering(MURENA_14_SCANNED)
    val scanPhotos = ScanPhotos(photoScanService, editions, seriesRepository, CoverLookupAnswering(null))

    // When
    val result = scanPhotos(List(4) { A_PHOTO })

    // Then
    result shouldBe Scanned(MURENA_14_SCANNED, null)
    photoScanService.asked shouldBe listOf(List(4) { A_PHOTO })
  }

  @Test
  fun `a Libris with no photo scan service has no photo scan whatever the photos`() {
    // Given
    val scanPhotos = ScanPhotos(null, editions, seriesRepository, CoverLookupAnswering(null))

    // When / Then
    scanPhotos(List(5) { A_PHOTO }) shouldBe NoPhotoScan
  }

  @Test
  fun `no photo is refused, the photo scan service not asked`() {
    // Given
    val photoScanService = PhotoScanServiceAnswering(MURENA_14_SCANNED)
    val scanPhotos = ScanPhotos(photoScanService, editions, seriesRepository, CoverLookupAnswering(null))

    // When
    val result = scanPhotos(emptyList())

    // Then
    result shouldBe NoPhoto
    photoScanService.asked shouldBe emptyList()
  }

  @Test
  fun `a photo over 3,000,000 bytes is refused, the photo scan service not asked`() {
    // Given
    val photoScanService = PhotoScanServiceAnswering(MURENA_14_SCANNED)
    val scanPhotos = ScanPhotos(photoScanService, editions, seriesRepository, CoverLookupAnswering(null))

    // When
    val result = scanPhotos(listOf(A_PHOTO, photoOf(3_000_001)))

    // Then
    result shouldBe PhotoTooLarge
    photoScanService.asked shouldBe emptyList()
  }

  @Test
  fun `a photo of 3,000,000 bytes is asked of the photo scan service`() {
    // Given
    val photoScanService = PhotoScanServiceAnswering(MURENA_14_SCANNED)
    val scanPhotos = ScanPhotos(photoScanService, editions, seriesRepository, CoverLookupAnswering(null))

    // When
    val result = scanPhotos(listOf(photoOf(3_000_000)))

    // Then
    result shouldBe Scanned(MURENA_14_SCANNED, null)
    photoScanService.asked shouldBe listOf(listOf(photoOf(3_000_000)))
  }

  @Test
  fun `a photo that is no JPEG is refused, the photo scan service not asked`() {
    // Given
    val photoScanService = PhotoScanServiceAnswering(MURENA_14_SCANNED)
    val scanPhotos = ScanPhotos(photoScanService, editions, seriesRepository, CoverLookupAnswering(null))

    // When
    val result = scanPhotos(listOf(A_PHOTO, NOT_A_JPEG))

    // Then
    result shouldBe NotAJpeg
    photoScanService.asked shouldBe emptyList()
  }

  @Test
  fun `a Libris with no photo scan service has no photo scan given no photo`() {
    // Given
    val scanPhotos = ScanPhotos(null, editions, seriesRepository, CoverLookupAnswering(null))

    // When / Then
    scanPhotos(emptyList()) shouldBe NoPhotoScan
  }

  @Test
  fun `photos whose ISBN read is a held edition's are answered by the held edition`() {
    // Given
    editions.insert(MURENA_14)
    val scanPhotos =
      ScanPhotos(PhotoScanServiceAnswering(MURENA_14_SCANNED), editions, seriesRepository, CoverLookupAnswering(null))

    // When
    val result = scanPhotos(listOf(A_PHOTO))

    // Then
    result shouldBe Held(MURENA_14.id, checkNotNull(EditionPreview.of(MURENA_14, null)), null)
  }

  @Test
  fun `a held edition with a stored cover is answered with the name of its cover`() {
    // Given
    val murena14 = MURENA_14.copy(coverName = MURENA_14_COVER)
    editions.insert(murena14)
    val scanPhotos =
      ScanPhotos(PhotoScanServiceAnswering(MURENA_14_SCANNED), editions, seriesRepository, CoverLookupAnswering(null))

    // When
    val result = scanPhotos(listOf(A_PHOTO))

    // Then
    result shouldBe Held(MURENA_14.id, checkNotNull(EditionPreview.of(murena14, null)), MURENA_14_COVER)
  }

  @Test
  fun `a held edition of a series is answered with the name of its series`() {
    // Given
    val murena = seriesRepository.findOrInsert(Series(SeriesId.new(), "Murena"))
    editions.insert(MURENA_14.copy(seriesVolume = SeriesVolume(murena.id, 14)))
    val scanPhotos =
      ScanPhotos(PhotoScanServiceAnswering(MURENA_14_SCANNED), editions, seriesRepository, CoverLookupAnswering(null))

    // When
    val result = scanPhotos(listOf(A_PHOTO))

    // Then
    result.shouldBeInstanceOf<Held>().preview.series shouldBe SeriesEntry("Murena", 14)
  }

  @Test
  fun `photos whose ISBN read Libris does not hold are answered with the cover on offer for it`() {
    // Given
    val coverLookup = CoverLookupAnswering(MURENA_14_COVER_ON_OFFER)
    val scanPhotos = ScanPhotos(PhotoScanServiceAnswering(MURENA_14_SCANNED), editions, seriesRepository, coverLookup)

    // When
    val result = scanPhotos(listOf(A_PHOTO))

    // Then
    result shouldBe Scanned(MURENA_14_SCANNED, MURENA_14_COVER_ON_OFFER)
    coverLookup.asked shouldBe listOf(isbnOf("9782505145516"))
  }

  @Test
  fun `photos with no ISBN read are answered with no cover, none asked`() {
    // Given
    val coverLookup = CoverLookupAnswering(MURENA_14_COVER_ON_OFFER)
    val scanPhotos = ScanPhotos(PhotoScanServiceAnswering(NO_ISBN_SCANNED), editions, seriesRepository, coverLookup)

    // When
    val result = scanPhotos(listOf(A_PHOTO))

    // Then
    result shouldBe Scanned(NO_ISBN_SCANNED, null)
    coverLookup.asked shouldBe emptyList()
  }

  @Test
  fun `a held edition is answered with no cover on offer, none asked`() {
    // Given
    editions.insert(MURENA_14)
    val coverLookup = CoverLookupAnswering(MURENA_14_COVER_ON_OFFER)
    val scanPhotos = ScanPhotos(PhotoScanServiceAnswering(MURENA_14_SCANNED), editions, seriesRepository, coverLookup)

    // When
    val result = scanPhotos(listOf(A_PHOTO))

    // Then
    result shouldBe Held(MURENA_14.id, checkNotNull(EditionPreview.of(MURENA_14, null)), null)
    coverLookup.asked shouldBe emptyList()
  }
}

private fun photoOf(size: Int): ByteArray =
  A_PHOTO + ByteArray(size - A_PHOTO.size)

private val A_PHOTO = jpegOf("a photo")

private val ANOTHER_PHOTO = jpegOf("another photo")

private val NOT_A_JPEG = "RIFF a picture".toByteArray()

private fun jpegOf(text: String): ByteArray =
  "FFD8FF".hexToByteArray() + text.toByteArray()

private val MURENA_14 = Edition(
  id = EditionId.new(),
  isbn = isbnOf("9782505145516"),
  kind = BD,
  title = "Murena, tome 14",
  subtitle = null,
  contributions = Contributions.of(emptyList()),
  seriesVolume = null,
  collection = null,
  publisher = null,
  publicationYear = null,
  language = null,
  pageCount = null,
  summary = null,
  coverName = null,
)

private val MURENA_14_COVER = CoverName("9c56cc51b374c3ba189210d5b6d4bf57790d351c96c47c02190ecf1e430635ab")

private val MURENA_14_COVER_ON_OFFER =
  CoverCandidate(INVENTAIRE, "https://inventaire.io/img/entities/100x600/34d6e7d9")

private val NO_ISBN_SCANNED = ScannedPreview.of(
  isbn = null,
  kind = BD,
  title = "À l'ombre de Mithra",
  subtitle = null,
  contributions = Contributions.of(listOf(Contribution("Jean Dufaux", WRITER), Contribution("Jérémy", ARTIST))),
  seriesName = "Murena",
  volumeNumber = 14,
  collection = null,
  publisher = "Dargaud",
  publicationYear = 2026,
  language = "fr",
  summary = null,
)
