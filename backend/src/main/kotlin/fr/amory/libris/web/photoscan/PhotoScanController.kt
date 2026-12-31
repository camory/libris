package fr.amory.libris.web.photoscan

import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.Held
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.NoPhoto
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.NoPhotoScan
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.NotAJpeg
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.PhotoScanUnavailable
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.PhotoTooLarge
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.Scanned
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.TooManyPhotos
import fr.amory.libris.bibliography.domain.Kind
import fr.amory.libris.library.application.photoscan.PhotoScan
import fr.amory.libris.library.application.photoscan.ScanPhotosForReader
import fr.amory.libris.library.domain.reader.Reader
import fr.amory.libris.web.bookshelf.CopyResponse
import fr.amory.libris.web.catalogue.ReaderReadingResponse
import fr.amory.libris.web.isbn.ContributionResponse
import fr.amory.libris.web.isbn.CoverCandidateResponse
import fr.amory.libris.web.isbn.SeriesEntryResponse
import fr.amory.libris.web.problem.NOT_FOUND_PROBLEM
import fr.amory.libris.web.problem.ValidationErrorResponse
import fr.amory.libris.web.problem.asResponse
import fr.amory.libris.web.problem.problem
import fr.amory.libris.web.problem.validationProblem
import fr.amory.libris.web.reading.ReadingResponse
import fr.amory.libris.web.tag.TagResponse
import fr.amory.libris.web.wish.ReaderWishResponse
import fr.amory.libris.web.wish.WishResponse
import org.springframework.http.HttpStatus.NOT_FOUND
import org.springframework.http.HttpStatus.SERVICE_UNAVAILABLE
import org.springframework.http.ProblemDetail
import org.springframework.http.ResponseEntity
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController
import org.springframework.web.multipart.MultipartFile

@RestController
class PhotoScanController(private val scanPhotosForReader: ScanPhotosForReader) {
  @PostMapping("/api/v1/photo-scans")
  fun photoScan(
    @AuthenticationPrincipal reader: Reader,
    @RequestParam("photos", required = false) parts: List<MultipartFile>?): ResponseEntity<Any> {
    val scan = scanPhotosForReader(reader.id, parts.orEmpty().map { it.bytes })
    return when (val result = scan.answer) {
      is Scanned           -> ResponseEntity.ok(PhotoScanResponse.from(result))
      is Held              -> ResponseEntity.ok(PhotoScanResponse.from(result, scan))
      PhotoScanUnavailable -> problem(SERVICE_UNAVAILABLE, PHOTO_SCAN_UNAVAILABLE_PROBLEM).asResponse()
      NoPhotoScan          -> problem(NOT_FOUND, NOT_FOUND_PROBLEM).asResponse()
      TooManyPhotos        -> photosRefused("too-many-photos").asResponse()
      NoPhoto              -> photosRefused("no-photo").asResponse()
      PhotoTooLarge        -> photosRefused("photo-too-large").asResponse()
      NotAJpeg             -> photosRefused("not-a-jpeg").asResponse()
    }
  }

  private fun photosRefused(code: String): ProblemDetail =
    validationProblem(listOf(ValidationErrorResponse(field = "photos", code = code)))
}

data class PhotoScanResponse(
  val id: String?,
  val isbn13: String?,
  val kind: Kind?,
  val title: String?,
  val subtitle: String?,
  val contributions: List<ContributionResponse>,
  val series: SeriesEntryResponse?,
  val collection: String?,
  val publisher: String?,
  val publicationYear: Int?,
  val language: String?,
  val pageCount: Int?,
  val summary: String?,
  val covers: List<CoverCandidateResponse>,
  val copies: List<CopyResponse>,
  val myReading: ReadingResponse?,
  val readings: List<ReaderReadingResponse>,
  val tags: List<TagResponse>,
  val myWish: WishResponse?,
  val wishes: List<ReaderWishResponse>) {
  companion object {
    fun from(scanned: Scanned): PhotoScanResponse =
      PhotoScanResponse(
        id = null,
        isbn13 = scanned.preview.isbn?.digits,
        kind = scanned.preview.kind,
        title = scanned.preview.title,
        subtitle = scanned.preview.subtitle,
        contributions = scanned.preview.contributions.map { ContributionResponse.from(it) },
        series = scanned.preview.series?.let { SeriesEntryResponse.from(it) },
        collection = scanned.preview.collection,
        publisher = scanned.preview.publisher,
        publicationYear = scanned.preview.publicationYear,
        language = scanned.preview.language?.value,
        pageCount = null,
        summary = scanned.preview.summary,
        covers = listOfNotNull(scanned.coverCandidate?.let { CoverCandidateResponse.from(it) }),
        copies = emptyList(),
        myReading = null,
        readings = emptyList(),
        tags = emptyList(),
        myWish = null,
        wishes = emptyList(),
      )

    fun from(held: Held, scan: PhotoScan): PhotoScanResponse =
      PhotoScanResponse(
        id = held.heldPreview.id.value.toString(),
        isbn13 = held.heldPreview.preview.isbn.digits,
        kind = held.heldPreview.preview.kind,
        title = held.heldPreview.preview.title,
        subtitle = held.heldPreview.preview.subtitle,
        contributions = held.heldPreview.preview.contributions.map { ContributionResponse.from(it) },
        series = held.heldPreview.preview.series?.let { SeriesEntryResponse.from(it) },
        collection = held.heldPreview.preview.collection,
        publisher = held.heldPreview.preview.publisher,
        publicationYear = held.heldPreview.preview.publicationYear,
        language = held.heldPreview.preview.language?.value,
        pageCount = held.heldPreview.preview.pageCount,
        summary = held.heldPreview.preview.summary,
        covers = listOfNotNull(held.heldPreview.coverName?.let { CoverCandidateResponse.from(it) }),
        copies = scan.copies.map { CopyResponse.from(it) },
        myReading = scan.readersView.reading?.let { ReadingResponse.from(it) },
        readings = scan.readersView.readings.map { ReaderReadingResponse.from(it) },
        tags = scan.readersView.tags.map { TagResponse.from(it) },
        myWish = scan.readersView.wish?.let { WishResponse.from(it) },
        wishes = scan.readersView.wishes.map { ReaderWishResponse.from(it) },
      )
  }
}

private const val PHOTO_SCAN_UNAVAILABLE_PROBLEM = "/problems/photo-scan-unavailable"
