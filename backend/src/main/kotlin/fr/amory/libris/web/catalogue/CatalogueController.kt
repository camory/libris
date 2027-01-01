package fr.amory.libris.web.catalogue

import fr.amory.libris.bibliography.domain.Kind
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.application.ReadersView
import fr.amory.libris.library.application.catalogue.BrowseCatalogue
import fr.amory.libris.library.application.catalogue.CataloguePage
import fr.amory.libris.library.application.catalogue.FindCatalogueEdition
import fr.amory.libris.library.application.catalogue.FindCatalogueEditionResult.Found
import fr.amory.libris.library.application.catalogue.FindCatalogueEditionResult.NoSuchEdition
import fr.amory.libris.library.application.catalogue.HeldEdition
import fr.amory.libris.library.application.catalogue.ListLatestEditions
import fr.amory.libris.library.application.catalogue.ReaderReading
import fr.amory.libris.library.application.catalogue.SaveEdition
import fr.amory.libris.library.application.catalogue.SaveEditionResult
import fr.amory.libris.library.application.catalogue.SaveEditionResult.Saved
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.copy.CatalogueQuery
import fr.amory.libris.library.domain.reader.Reader
import fr.amory.libris.library.domain.reading.ReadingState
import fr.amory.libris.library.domain.tag.TagName
import fr.amory.libris.web.bookshelf.CopyResponse
import fr.amory.libris.web.catalogue.EditionDetailsValidation.Accepted
import fr.amory.libris.web.catalogue.EditionDetailsValidation.Refused
import fr.amory.libris.web.cover.coverPathOf
import fr.amory.libris.web.isbn.ContributionResponse
import fr.amory.libris.web.isbn.SeriesEntryResponse
import fr.amory.libris.web.problem.NOT_FOUND_PROBLEM
import fr.amory.libris.web.problem.ValidationErrorResponse
import fr.amory.libris.web.problem.asResponse
import fr.amory.libris.web.problem.problem
import fr.amory.libris.web.problem.validationProblem
import fr.amory.libris.web.reader.ReaderResponse
import fr.amory.libris.web.reading.ReadingResponse
import fr.amory.libris.web.tag.TagResponse
import fr.amory.libris.web.wish.ReaderWishResponse
import fr.amory.libris.web.wish.WishResponse
import org.springframework.http.HttpStatus.NOT_FOUND
import org.springframework.http.HttpStatus.OK
import org.springframework.http.ProblemDetail
import org.springframework.http.ResponseEntity
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController
import java.util.UUID

@RestController
class CatalogueController(
  private val browseCatalogue: BrowseCatalogue,
  private val findCatalogueEdition: FindCatalogueEdition,
  private val saveEdition: SaveEdition,
  private val listLatestEditions: ListLatestEditions) {
  @GetMapping("/api/v1/editions")
  fun editions(
    @AuthenticationPrincipal reader: Reader,
    @RequestParam("q") q: String?,
    @RequestParam("tag") tag: String?,
    @RequestParam("bookshelf") bookshelfId: UUID?,
    @RequestParam("after") after: UUID?): ResponseEntity<Any> {
    val tagName = tag?.let { TagName.of(it) ?: return notATagName().asResponse() }
    val page = browseCatalogue(
      reader.id,
      q?.let(CatalogueQuery::of),
      tagName,
      bookshelfId?.let { BookshelfId(it) },
      after?.let { EditionId(it) },
    )
    return ResponseEntity.ok(CataloguePageResponse.from(page))
  }

  @GetMapping("/api/v1/editions/{id}")
  fun find(@AuthenticationPrincipal reader: Reader, @PathVariable("id") id: UUID): ResponseEntity<Any> =
    when (val result = findCatalogueEdition(reader.id, EditionId(id))) {
      is Found      -> ResponseEntity.status(OK).body(AnnotatedEditionResponse.from(result.held, result.readersView))
      NoSuchEdition -> problem(NOT_FOUND, NOT_FOUND_PROBLEM).asResponse()
    }

  @PutMapping("/api/v1/editions/{id}")
  fun save(
    @AuthenticationPrincipal reader: Reader,
    @PathVariable("id") id: UUID,
    @RequestBody request: EditionDetailsRequest): ResponseEntity<Any> =
    when (val validation = request.validate()) {
      is Refused  -> validationProblem(validation.errors).asResponse()
      is Accepted -> responseOf(saveEdition(reader.id, EditionId(id), validation.details))
    }

  @GetMapping("/api/v1/me/latest-editions")
  fun latest(@AuthenticationPrincipal reader: Reader): ResponseEntity<Any> =
    ResponseEntity.ok(listLatestEditions(reader.id).map { EditionResponse.from(it) })

  private fun notATagName(): ProblemDetail =
    validationProblem(listOf(ValidationErrorResponse(field = "tag", code = "not-a-tag-name")))

  private fun responseOf(result: SaveEditionResult): ResponseEntity<Any> =
    when (result) {
      is Saved                        -> ResponseEntity.status(OK).body(EditionResponse.from(result.held))
      SaveEditionResult.NoSuchEdition -> problem(NOT_FOUND, NOT_FOUND_PROBLEM).asResponse()
    }
}

data class CataloguePageResponse(
  val editions: List<EditionResponse>,
  val next: String?,
  val near: Boolean) {
  companion object {
    fun from(page: CataloguePage): CataloguePageResponse =
      CataloguePageResponse(
        editions = page.held.map { EditionResponse.from(it) },
        next = page.next?.value?.toString(),
        near = page.near,
      )
  }
}

data class EditionResponse(
  val id: String,
  val isbn13: String?,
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
  val coverUrl: String?,
  val copies: List<CopyResponse>) {
  companion object {
    fun from(held: HeldEdition): EditionResponse =
      EditionResponse(
        id = held.edition.id.value.toString(),
        isbn13 = held.edition.isbn?.digits,
        kind = held.edition.kind,
        title = held.edition.title,
        subtitle = held.edition.subtitle,
        contributions = held.edition.contributions.map { ContributionResponse.from(it) },
        series = held.series?.let { SeriesEntryResponse.from(it) },
        collection = held.edition.collection,
        publisher = held.edition.publisher,
        publicationYear = held.edition.publicationYear,
        language = held.edition.language?.value,
        pageCount = held.edition.pageCount,
        summary = held.edition.summary,
        coverUrl = held.edition.coverName?.let { coverPathOf(it) },
        copies = held.copies.map { CopyResponse.from(it) },
      )
  }
}

data class AnnotatedEditionResponse(
  val id: String,
  val isbn13: String?,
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
  val coverUrl: String?,
  val copies: List<CopyResponse>,
  val myReading: ReadingResponse?,
  val readings: List<ReaderReadingResponse>,
  val tags: List<TagResponse>,
  val myWish: WishResponse?,
  val wishes: List<ReaderWishResponse>) {
  companion object {
    fun from(held: HeldEdition, readersView: ReadersView): AnnotatedEditionResponse =
      AnnotatedEditionResponse(
        id = held.edition.id.value.toString(),
        isbn13 = held.edition.isbn?.digits,
        kind = held.edition.kind,
        title = held.edition.title,
        subtitle = held.edition.subtitle,
        contributions = held.edition.contributions.map { ContributionResponse.from(it) },
        series = held.series?.let { SeriesEntryResponse.from(it) },
        collection = held.edition.collection,
        publisher = held.edition.publisher,
        publicationYear = held.edition.publicationYear,
        language = held.edition.language?.value,
        pageCount = held.edition.pageCount,
        summary = held.edition.summary,
        coverUrl = held.edition.coverName?.let { coverPathOf(it) },
        copies = held.copies.map { CopyResponse.from(it) },
        myReading = readersView.reading?.let { ReadingResponse.from(it) },
        readings = readersView.readings.map { ReaderReadingResponse.from(it) },
        tags = readersView.tags.map { TagResponse.from(it) },
        myWish = readersView.wish?.let { WishResponse.from(it) },
        wishes = readersView.wishes.map { ReaderWishResponse.from(it) },
      )
  }
}

data class ReaderReadingResponse(
  val reader: ReaderResponse,
  val state: ReadingState?,
  val rating: Int?) {
  companion object {
    fun from(readerReading: ReaderReading): ReaderReadingResponse =
      ReaderReadingResponse(
        reader = ReaderResponse(readerReading.readerId.value.toString(), readerReading.displayName),
        state = readerReading.state,
        rating = readerReading.rating?.value,
      )
  }
}
