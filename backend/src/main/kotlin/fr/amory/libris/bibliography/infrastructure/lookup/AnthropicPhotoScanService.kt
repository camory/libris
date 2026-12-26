package fr.amory.libris.bibliography.infrastructure.lookup

import fr.amory.libris.bibliography.domain.photoscan.PhotoScanService
import fr.amory.libris.bibliography.domain.photoscan.ScannedPreview

class AnthropicPhotoScanService : PhotoScanService {
  override fun previewIn(photos: List<ByteArray>): ScannedPreview? =
    null
}
