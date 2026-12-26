package fr.amory.libris.bibliography.application.photoscan

import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.NoPhoto
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.NoPhotoScan
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.PhotoScanUnavailable
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.PhotoTooLarge
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.Scanned
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.TooManyPhotos
import fr.amory.libris.bibliography.fixture.MURENA_14_SCANNED
import fr.amory.libris.bibliography.fixture.PhotoScanServiceAnswering
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test

class ScanPhotosTest {
  @Test
  fun `a Libris with no photo scan service has no photo scan`() {
    // Given
    val scanPhotos = ScanPhotos(null)

    // When / Then
    scanPhotos(listOf(A_PHOTO, ANOTHER_PHOTO)) shouldBe NoPhotoScan
  }

  @Test
  fun `a photo scan service that failed leaves the photo scan unavailable`() {
    // Given
    val scanPhotos = ScanPhotos(PhotoScanServiceAnswering(null))

    // When / Then
    scanPhotos(listOf(A_PHOTO)) shouldBe PhotoScanUnavailable
  }

  @Test
  fun `the photos are answered with what the photo scan service read from them`() {
    // Given
    val photoScanService = PhotoScanServiceAnswering(MURENA_14_SCANNED)
    val scanPhotos = ScanPhotos(photoScanService)

    // When
    val result = scanPhotos(listOf(A_PHOTO, ANOTHER_PHOTO))

    // Then
    result shouldBe Scanned(MURENA_14_SCANNED)
    photoScanService.asked shouldBe listOf(listOf(A_PHOTO, ANOTHER_PHOTO))
  }

  @Test
  fun `more than four photos are refused, the photo scan service not asked`() {
    // Given
    val photoScanService = PhotoScanServiceAnswering(MURENA_14_SCANNED)
    val scanPhotos = ScanPhotos(photoScanService)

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
    val scanPhotos = ScanPhotos(photoScanService)

    // When
    val result = scanPhotos(List(4) { A_PHOTO })

    // Then
    result shouldBe Scanned(MURENA_14_SCANNED)
    photoScanService.asked shouldBe listOf(List(4) { A_PHOTO })
  }

  @Test
  fun `a Libris with no photo scan service has no photo scan whatever the photos`() {
    // Given
    val scanPhotos = ScanPhotos(null)

    // When / Then
    scanPhotos(List(5) { A_PHOTO }) shouldBe NoPhotoScan
  }

  @Test
  fun `no photo is refused, the photo scan service not asked`() {
    // Given
    val photoScanService = PhotoScanServiceAnswering(MURENA_14_SCANNED)
    val scanPhotos = ScanPhotos(photoScanService)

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
    val scanPhotos = ScanPhotos(photoScanService)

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
    val scanPhotos = ScanPhotos(photoScanService)

    // When
    val result = scanPhotos(listOf(photoOf(3_000_000)))

    // Then
    result shouldBe Scanned(MURENA_14_SCANNED)
    photoScanService.asked shouldBe listOf(listOf(photoOf(3_000_000)))
  }
}

private fun photoOf(size: Int): ByteArray =
  A_PHOTO + ByteArray(size - A_PHOTO.size)

private val A_PHOTO = "a photo".toByteArray()

private val ANOTHER_PHOTO = "another photo".toByteArray()
