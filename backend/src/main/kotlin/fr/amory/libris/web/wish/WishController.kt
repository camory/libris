package fr.amory.libris.web.wish

import fr.amory.libris.bibliography.domain.Kind
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.application.wish.ListWishes
import fr.amory.libris.library.application.wish.TakeBackWish
import fr.amory.libris.library.application.wish.WishEdition
import fr.amory.libris.library.application.wish.WishEditionResult.NoSuchEdition
import fr.amory.libris.library.application.wish.WishEditionResult.Wished
import fr.amory.libris.library.application.wish.WishNewEdition
import fr.amory.libris.library.application.wish.WishedBy
import fr.amory.libris.library.application.wish.WishedEdition
import fr.amory.libris.library.application.wish.Wishes
import fr.amory.libris.library.domain.reader.Reader
import fr.amory.libris.web.bookshelf.CopyResponse
import fr.amory.libris.web.bookshelf.NewEditionRequest
import fr.amory.libris.web.bookshelf.NewEditionValidation.Accepted
import fr.amory.libris.web.bookshelf.NewEditionValidation.Refused
import fr.amory.libris.web.catalogue.ReaderReadingResponse
import fr.amory.libris.web.cover.coverPathOf
import fr.amory.libris.web.isbn.ContributionResponse
import fr.amory.libris.web.isbn.SeriesEntryResponse
import fr.amory.libris.web.problem.NOT_FOUND_PROBLEM
import fr.amory.libris.web.problem.asResponse
import fr.amory.libris.web.problem.problem
import fr.amory.libris.web.problem.validationProblem
import fr.amory.libris.web.reader.ReaderResponse
import fr.amory.libris.web.reading.ReadingResponse
import fr.amory.libris.web.tag.TagResponse
import org.springframework.http.HttpStatus.CREATED
import org.springframework.http.HttpStatus.NOT_FOUND
import org.springframework.http.HttpStatus.NO_CONTENT
import org.springframework.http.HttpStatus.OK
import org.springframework.http.ResponseEntity
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RestController
import java.util.UUID

@RestController
class WishController(
  private val wishNewEdition: WishNewEdition,
  private val wishEdition: WishEdition,
  private val takeBackWish: TakeBackWish,
  private val listWishes: ListWishes) {
  @PostMapping("/api/v1/me/wishes")
  fun wishNew(@AuthenticationPrincipal reader: Reader, @RequestBody request: NewEditionRequest): ResponseEntity<Any> =
    when (val validation = request.validate()) {
      is Refused  -> validationProblem(validation.errors).asResponse()
      is Accepted -> createdResponseOf(wishNewEdition(reader.id, validation.newEdition))
    }

  @PutMapping("/api/v1/me/wishes/{editionId}")
  fun wish(
    @AuthenticationPrincipal reader: Reader,
    @PathVariable("editionId") editionId: UUID): ResponseEntity<Any> =
    when (val result = wishEdition(reader.id, EditionId(editionId))) {
      is Wished     -> ResponseEntity.status(OK).body(WishResponse.from(result.wish))
      NoSuchEdition -> problem(NOT_FOUND, NOT_FOUND_PROBLEM).asResponse()
    }

  @DeleteMapping("/api/v1/me/wishes/{editionId}")
  fun takeBack(
    @AuthenticationPrincipal reader: Reader,
    @PathVariable("editionId") editionId: UUID): ResponseEntity<Any> {
    takeBackWish(reader.id, EditionId(editionId))
    return ResponseEntity.status(NO_CONTENT).build()
  }

  @GetMapping("/api/v1/wishes")
  fun list(@AuthenticationPrincipal reader: Reader): WishesResponse =
    WishesResponse.from(listWishes(reader))

  private fun createdResponseOf(wished: WishedEdition): ResponseEntity<Any> =
    ResponseEntity.status(CREATED).body(WishedEditionResponse.from(wished))
}

data class WishesResponse(
  val readers: List<ReaderResponse>,
  val editions: List<WishedByResponse>) {
  companion object {
    fun from(wishes: Wishes): WishesResponse =
      WishesResponse(
        readers = wishes.readers.map { ReaderResponse.from(it) },
        editions = wishes.editions.map { WishedByResponse.from(it) },
      )
  }
}

data class WishedByResponse(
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
  val wishes: List<ReaderWishResponse>) {
  companion object {
    fun from(wished: WishedBy): WishedByResponse {
      val held = wished.edition
      return WishedByResponse(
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
        wishes = wished.wishes.map { ReaderWishResponse.from(it) },
      )
    }
  }
}

data class WishedEditionResponse(
  val editionId: String,
  val myReading: ReadingResponse?,
  val readings: List<ReaderReadingResponse>,
  val tags: List<TagResponse>,
  val myWish: WishResponse?,
  val wishes: List<ReaderWishResponse>) {
  companion object {
    fun from(wished: WishedEdition): WishedEditionResponse =
      WishedEditionResponse(
        editionId = wished.editionId.value.toString(),
        myReading = wished.readersView.reading?.let { ReadingResponse.from(it) },
        readings = wished.readersView.readings.map { ReaderReadingResponse.from(it) },
        tags = wished.readersView.tags.map { TagResponse.from(it) },
        myWish = wished.readersView.wish?.let { WishResponse.from(it) },
        wishes = wished.readersView.wishes.map { ReaderWishResponse.from(it) },
      )
  }
}
