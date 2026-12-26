package fr.amory.libris.bibliography.application.photoscan

import fr.amory.libris.bibliography.domain.cover.CoverName
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.domain.lookup.CoverCandidate
import fr.amory.libris.bibliography.domain.lookup.EditionPreview
import fr.amory.libris.bibliography.domain.photoscan.ScannedPreview

sealed class PhotoScanResult {
  data class Scanned(val preview: ScannedPreview, val coverCandidate: CoverCandidate?) : PhotoScanResult()

  data class Held(val id: EditionId, val preview: EditionPreview, val coverName: CoverName?) : PhotoScanResult()

  data object PhotoScanUnavailable : PhotoScanResult()

  data object NoPhotoScan : PhotoScanResult()

  data object TooManyPhotos : PhotoScanResult()

  data object NoPhoto : PhotoScanResult()

  data object PhotoTooLarge : PhotoScanResult()

  data object NotAJpeg : PhotoScanResult()
}
