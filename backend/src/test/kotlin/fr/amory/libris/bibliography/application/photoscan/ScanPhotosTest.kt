package fr.amory.libris.bibliography.application.photoscan

import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.NoPhotoScan
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.PhotoScanUnavailable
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
}

private val A_PHOTO = "a photo".toByteArray()

private val ANOTHER_PHOTO = "another photo".toByteArray()
