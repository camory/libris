package fr.amory.libris.web.isbn

import fr.amory.libris.bibliography.application.lookup.EditionLookupResult.Found
import fr.amory.libris.bibliography.application.lookup.EditionLookupResult.Held
import fr.amory.libris.bibliography.application.lookup.EditionLookupResult.SourcesUnavailable
import fr.amory.libris.bibliography.application.lookup.EditionLookupResult.UnknownIsbn
import fr.amory.libris.bibliography.domain.Contribution
import fr.amory.libris.bibliography.domain.ContributionRole
import fr.amory.libris.bibliography.domain.Kind
import fr.amory.libris.bibliography.domain.SeriesEntry
import fr.amory.libris.bibliography.domain.cover.CoverName
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.domain.lookup.CoverCandidate
import fr.amory.libris.bibliography.domain.lookup.EditionPreview
import fr.amory.libris.library.application.lookup.IsbnLookup
import fr.amory.libris.library.application.lookup.LookupIsbnForReader
import fr.amory.libris.library.domain.reader.Reader
import fr.amory.libris.web.bookshelf.CopyResponse
import fr.amory.libris.web.catalogue.ReaderReadingResponse
import fr.amory.libris.web.cover.coverPathOf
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
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.RestController

@RestController
class IsbnController(private val lookupIsbnForReader: LookupIsbnForReader) {
  @GetMapping("/api/v1/isbn/{isbn}")
  fun isbn(@AuthenticationPrincipal reader: Reader, @PathVariable("isbn") text: String): ResponseEntity<Any> {
    val isbn = isbn13Of(text) ?: return notAnIsbn().asResponse()
    val lookup = lookupIsbnForReader(reader.id, isbn)
    return when (val result = lookup.answer) {
      is Held            -> ResponseEntity.ok(IsbnLookupResponse.from(result, lookup))
      is Found           -> ResponseEntity.ok(IsbnLookupResponse.from(result, lookup))
      UnknownIsbn        -> problem(NOT_FOUND, NOT_FOUND_PROBLEM).asResponse()
      SourcesUnavailable -> problem(SERVICE_UNAVAILABLE, SOURCES_UNAVAILABLE_PROBLEM).asResponse()
    }
  }

  private fun notAnIsbn(): ProblemDetail =
    validationProblem(listOf(ValidationErrorResponse(field = "isbn", code = "not-an-isbn")))
}

data class IsbnLookupResponse(
  val id: String?,
  val isbn13: String,
  val kind: Kind,
  val title: String,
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
    fun from(held: Held, lookup: IsbnLookup): IsbnLookupResponse =
      from(
        held.heldPreview.id,
        held.heldPreview.preview,
        listOfNotNull(held.heldPreview.coverName?.let { CoverCandidateResponse.from(it) }),
        lookup,
      )

    fun from(found: Found, lookup: IsbnLookup): IsbnLookupResponse =
      from(null, found.preview, found.covers.map { CoverCandidateResponse.from(it) }, lookup)

    private fun from(
      id: EditionId?,
      preview: EditionPreview,
      covers: List<CoverCandidateResponse>,
      lookup: IsbnLookup): IsbnLookupResponse =
      IsbnLookupResponse(
        id = id?.value?.toString(),
        isbn13 = preview.isbn.digits,
        kind = preview.kind,
        title = preview.title,
        subtitle = preview.subtitle,
        contributions = preview.contributions.map { ContributionResponse.from(it) },
        series = preview.series?.let { SeriesEntryResponse.from(it) },
        collection = preview.collection,
        publisher = preview.publisher,
        publicationYear = preview.publicationYear,
        language = preview.language?.value,
        pageCount = preview.pageCount,
        summary = preview.summary,
        covers = covers,
        copies = lookup.copies.map { CopyResponse.from(it) },
        myReading = lookup.readersView.reading?.let { ReadingResponse.from(it) },
        readings = lookup.readersView.readings.map { ReaderReadingResponse.from(it) },
        tags = lookup.readersView.tags.map { TagResponse.from(it) },
        myWish = lookup.readersView.wish?.let { WishResponse.from(it) },
        wishes = lookup.readersView.wishes.map { ReaderWishResponse.from(it) },
      )
  }
}

data class ContributionResponse(
  val name: String,
  val role: ContributionRole) {
  companion object {
    fun from(contribution: Contribution): ContributionResponse =
      ContributionResponse(contribution.name, contribution.role)
  }
}

data class SeriesEntryResponse(
  val name: String,
  val volumeNumber: Int?) {
  companion object {
    fun from(series: SeriesEntry): SeriesEntryResponse =
      SeriesEntryResponse(series.name, series.volumeNumber)
  }
}

data class CoverCandidateResponse(
  val source: String,
  val url: String) {
  companion object {
    fun from(candidate: CoverCandidate): CoverCandidateResponse =
      CoverCandidateResponse(candidate.source.label, candidate.url)

    fun from(name: CoverName): CoverCandidateResponse =
      CoverCandidateResponse("Libris", coverPathOf(name))
  }
}

private const val SOURCES_UNAVAILABLE_PROBLEM = "/problems/sources-unavailable"
