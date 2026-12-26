package fr.amory.libris.bibliography.application.photoscan

import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.NoPhotoScan
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.PhotoScanUnavailable
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.Scanned
import fr.amory.libris.bibliography.domain.photoscan.PhotoScanService
import org.springframework.stereotype.Service

@Service
class ScanPhotos(private val photoScanService: PhotoScanService?) {
  operator fun invoke(photos: List<ByteArray>): PhotoScanResult {
    val service = photoScanService ?: return NoPhotoScan
    return service.previewIn(photos)?.let(::Scanned) ?: PhotoScanUnavailable
  }
}
