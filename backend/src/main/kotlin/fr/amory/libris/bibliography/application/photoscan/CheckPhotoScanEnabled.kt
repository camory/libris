package fr.amory.libris.bibliography.application.photoscan

import fr.amory.libris.bibliography.domain.photoscan.PhotoScanService
import org.springframework.stereotype.Service

@Service
class CheckPhotoScanEnabled(private val photoScanService: PhotoScanService?) {
  operator fun invoke(): Boolean =
    photoScanService != null
}
