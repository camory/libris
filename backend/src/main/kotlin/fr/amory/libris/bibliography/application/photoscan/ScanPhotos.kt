package fr.amory.libris.bibliography.application.photoscan

import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.NoPhoto
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.NoPhotoScan
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.NotAJpeg
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.PhotoScanUnavailable
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.PhotoTooLarge
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.Scanned
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.TooManyPhotos
import fr.amory.libris.bibliography.domain.photoscan.PhotoScanService
import org.springframework.stereotype.Service

@Service
class ScanPhotos(private val photoScanService: PhotoScanService?) {
  operator fun invoke(photos: List<ByteArray>): PhotoScanResult =
    when {
      photoScanService == null  -> NoPhotoScan
      photos.isEmpty()          -> NoPhoto
      photos.size > MOST_PHOTOS -> TooManyPhotos
      photos.any(::isTooLarge)  -> PhotoTooLarge
      photos.any(::isNotAJpeg)  -> NotAJpeg
      else                      -> photoScanService.previewIn(photos)?.let(::Scanned) ?: PhotoScanUnavailable
    }
}

private const val MOST_PHOTOS = 4

private fun isTooLarge(photo: ByteArray): Boolean =
  photo.size > MOST_BYTES_A_PHOTO

private const val MOST_BYTES_A_PHOTO = 3_000_000

private fun isNotAJpeg(photo: ByteArray): Boolean =
  photo.asList().take(JPEG_START.size) != JPEG_START

private val JPEG_START = "FFD8FF".hexToByteArray().asList()
