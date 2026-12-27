package fr.amory.libris.bibliography.application.photoscan

import fr.amory.libris.bibliography.application.lookup.HeldPreview
import fr.amory.libris.bibliography.domain.lookup.CoverCandidate
import fr.amory.libris.bibliography.domain.photoscan.ScannedPreview

sealed class PhotoScanResult {
  data class Scanned(val preview: ScannedPreview, val coverCandidate: CoverCandidate?) : PhotoScanResult()

  data class Held(val heldPreview: HeldPreview) : PhotoScanResult()

  data object PhotoScanUnavailable : PhotoScanResult()

  data object NoPhotoScan : PhotoScanResult()

  data object TooManyPhotos : PhotoScanResult()

  data object NoPhoto : PhotoScanResult()

  data object PhotoTooLarge : PhotoScanResult()

  data object NotAJpeg : PhotoScanResult()
}
