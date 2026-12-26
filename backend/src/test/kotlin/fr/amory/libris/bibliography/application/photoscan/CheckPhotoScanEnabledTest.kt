package fr.amory.libris.bibliography.application.photoscan

import fr.amory.libris.bibliography.fixture.PhotoScanServiceAnswering
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test

class CheckPhotoScanEnabledTest {
  @Test
  fun `a Libris given a photo scan service can read photos`() {
    // Given
    val checkPhotoScanEnabled = CheckPhotoScanEnabled(PhotoScanServiceAnswering(null))

    // When / Then
    checkPhotoScanEnabled() shouldBe true
  }

  @Test
  fun `a Libris given no photo scan service cannot read photos`() {
    // Given
    val checkPhotoScanEnabled = CheckPhotoScanEnabled(null)

    // When / Then
    checkPhotoScanEnabled() shouldBe false
  }
}
