package fr.amory.libris.bibliography.fixture

import fr.amory.libris.bibliography.domain.photoscan.PhotoScanService
import fr.amory.libris.bibliography.domain.photoscan.ScannedPreview

class PhotoScanServiceAnswering(private val preview: ScannedPreview?) : PhotoScanService {
  private val photoLists = mutableListOf<List<ByteArray>>()

  val asked: List<List<ByteArray>> get() = photoLists.toList()

  override fun previewIn(photos: List<ByteArray>): ScannedPreview? {
    photoLists += photos
    return preview
  }
}
