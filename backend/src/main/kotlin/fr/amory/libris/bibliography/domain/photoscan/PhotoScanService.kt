package fr.amory.libris.bibliography.domain.photoscan

interface PhotoScanService {
  fun previewIn(photos: List<ByteArray>): ScannedPreview?
}
