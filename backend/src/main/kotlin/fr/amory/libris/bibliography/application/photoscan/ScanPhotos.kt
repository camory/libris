package fr.amory.libris.bibliography.application.photoscan

import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.Held
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.NoPhoto
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.NoPhotoScan
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.NotAJpeg
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.PhotoScanUnavailable
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.PhotoTooLarge
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.Scanned
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.TooManyPhotos
import fr.amory.libris.bibliography.domain.SeriesEntry
import fr.amory.libris.bibliography.domain.edition.Edition
import fr.amory.libris.bibliography.domain.edition.EditionRepository
import fr.amory.libris.bibliography.domain.lookup.CoverLookup
import fr.amory.libris.bibliography.domain.lookup.EditionPreview
import fr.amory.libris.bibliography.domain.photoscan.PhotoScanService
import fr.amory.libris.bibliography.domain.photoscan.ScannedPreview
import fr.amory.libris.bibliography.domain.series.SeriesRepository
import org.springframework.stereotype.Service

@Service
class ScanPhotos(
  private val photoScanService: PhotoScanService?,
  private val editions: EditionRepository,
  private val seriesRepository: SeriesRepository,
  private val coverLookup: CoverLookup) {
  operator fun invoke(photos: List<ByteArray>): PhotoScanResult =
    when {
      photoScanService == null  -> NoPhotoScan
      photos.isEmpty()          -> NoPhoto
      photos.size > MOST_PHOTOS -> TooManyPhotos
      photos.any(::isTooLarge)  -> PhotoTooLarge
      photos.any(::isNotAJpeg)  -> NotAJpeg
      else                      -> photoScanService.previewIn(photos)?.let(::answerOf) ?: PhotoScanUnavailable
    }

  private fun answerOf(preview: ScannedPreview): PhotoScanResult =
    preview.isbn?.let(editions::findByIsbn)?.let(::held) ?: scanned(preview)

  private fun held(edition: Edition): Held? =
    EditionPreview.of(edition, seriesEntryOf(edition))?.let { Held(edition.id, it, edition.coverName) }

  private fun scanned(preview: ScannedPreview): Scanned =
    Scanned(preview, preview.isbn?.let(coverLookup::candidateFor))

  private fun seriesEntryOf(edition: Edition): SeriesEntry? =
    edition.seriesVolume?.let { volume -> seriesRepository.findById(volume.seriesId)?.let(volume::entryIn) }
}

private const val MOST_PHOTOS = 4

private fun isTooLarge(photo: ByteArray): Boolean =
  photo.size > MOST_BYTES_A_PHOTO

private const val MOST_BYTES_A_PHOTO = 3_000_000

private fun isNotAJpeg(photo: ByteArray): Boolean =
  photo.asList().take(JPEG_START.size) != JPEG_START

private val JPEG_START = "FFD8FF".hexToByteArray().asList()
