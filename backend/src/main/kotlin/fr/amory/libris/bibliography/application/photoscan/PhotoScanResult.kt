package fr.amory.libris.bibliography.application.photoscan

sealed class PhotoScanResult {
  data object NoPhotoScan : PhotoScanResult()
}
