package fr.amory.libris.web.bookshelf

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.application.AddCopyOfHeldEdition
import fr.amory.libris.library.application.AddCopyResult
import fr.amory.libris.library.application.AddCopyResult.Added
import fr.amory.libris.library.application.AddCopyResult.NoSuchBookshelf
import fr.amory.libris.library.application.AddCopyResult.NoSuchEdition
import fr.amory.libris.library.application.AddCopyResult.NotAnOwner
import fr.amory.libris.library.application.AddCopyToBookshelf
import fr.amory.libris.library.application.AddMemberResult
import fr.amory.libris.library.application.AddMemberResult.AlreadyAMember
import fr.amory.libris.library.application.AddMemberResult.UnknownReader
import fr.amory.libris.library.application.AddMemberToBookshelf
import fr.amory.libris.library.application.BookshelfMember
import fr.amory.libris.library.application.CopyOnBookshelf
import fr.amory.libris.library.application.CreateBookshelf
import fr.amory.libris.library.application.CreateBookshelfResult.Created
import fr.amory.libris.library.application.CreateBookshelfResult.NameTaken
import fr.amory.libris.library.application.FindBookshelf
import fr.amory.libris.library.application.FindBookshelfResult
import fr.amory.libris.library.application.FindBookshelfResult.Found
import fr.amory.libris.library.application.ListReaderBookshelves
import fr.amory.libris.library.application.ReaderBookshelf
import fr.amory.libris.library.domain.bookshelf.Bookshelf
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.bookshelf.MembershipRole
import fr.amory.libris.library.domain.reader.Reader
import fr.amory.libris.web.bookshelf.NewEditionValidation.Accepted
import fr.amory.libris.web.bookshelf.NewEditionValidation.Refused
import fr.amory.libris.web.catalogue.ReaderReadingResponse
import fr.amory.libris.web.problem.CONFLICT_PROBLEM
import fr.amory.libris.web.problem.NOT_FOUND_PROBLEM
import fr.amory.libris.web.problem.ValidationErrorResponse
import fr.amory.libris.web.problem.asResponse
import fr.amory.libris.web.problem.problem
import fr.amory.libris.web.problem.validationProblem
import fr.amory.libris.web.reading.ReadingResponse
import fr.amory.libris.web.tag.TagResponse
import fr.amory.libris.web.wish.ReaderWishResponse
import fr.amory.libris.web.wish.WishResponse
import org.springframework.http.HttpStatus.CONFLICT
import org.springframework.http.HttpStatus.CREATED
import org.springframework.http.HttpStatus.NOT_FOUND
import org.springframework.http.HttpStatus.OK
import org.springframework.http.ResponseEntity
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RestController
import java.util.UUID

@RestController
class BookshelfController(
  private val listReaderBookshelves: ListReaderBookshelves,
  private val createBookshelf: CreateBookshelf,
  private val findBookshelf: FindBookshelf,
  private val addCopyToBookshelf: AddCopyToBookshelf,
  private val addCopyOfHeldEdition: AddCopyOfHeldEdition,
  private val addMemberToBookshelf: AddMemberToBookshelf) {
  @GetMapping("/api/v1/bookshelves")
  fun list(@AuthenticationPrincipal reader: Reader): List<ReaderBookshelfResponse> =
    listReaderBookshelves(reader).map { ReaderBookshelfResponse.from(it) }

  @PostMapping("/api/v1/bookshelves")
  fun create(@AuthenticationPrincipal reader: Reader, @RequestBody request: NewBookshelfRequest): ResponseEntity<Any> {
    val name = request.validate() ?: return blankName()
    return when (val result = createBookshelf(reader.id, name)) {
      is Created -> ResponseEntity.status(CREATED).body(BookshelfResponse.from(result.bookshelf))
      NameTaken  -> problem(CONFLICT, CONFLICT_PROBLEM).asResponse()
    }
  }

  @GetMapping("/api/v1/bookshelves/{id}")
  fun find(@AuthenticationPrincipal reader: Reader, @PathVariable("id") id: UUID): ResponseEntity<Any> =
    when (val result = findBookshelf(reader.id, BookshelfId(id))) {
      is Found                            -> ResponseEntity.status(OK).body(BookshelfWithMembersResponse.from(result))
      FindBookshelfResult.NoSuchBookshelf -> notFound()
    }

  @PostMapping("/api/v1/bookshelves/{id}/copies")
  fun add(
    @AuthenticationPrincipal reader: Reader,
    @PathVariable("id") id: UUID,
    @RequestBody request: NewEditionRequest): ResponseEntity<Any> =
    when (val validation = request.validate()) {
      is Refused  -> validationProblem(validation.errors).asResponse()
      is Accepted -> responseOf(addCopyToBookshelf(reader.id, BookshelfId(id), validation.newEdition))
    }

  @PostMapping("/api/v1/bookshelves/{id}/editions/{editionId}/copies")
  fun addHeldEdition(
    @AuthenticationPrincipal reader: Reader,
    @PathVariable("id") id: UUID,
    @PathVariable("editionId") editionId: UUID): ResponseEntity<Any> =
    responseOf(addCopyOfHeldEdition(reader.id, BookshelfId(id), EditionId(editionId)))

  @PostMapping("/api/v1/bookshelves/{id}/members")
  fun addMember(
    @AuthenticationPrincipal reader: Reader,
    @PathVariable("id") id: UUID,
    @RequestBody request: NewMemberRequest): ResponseEntity<Any> =
    when (val result = addMemberToBookshelf(reader.id, BookshelfId(id), request.toMembership())) {
      is AddMemberResult.Added        -> ResponseEntity.status(CREATED).body(MemberResponse.from(result.member))
      AddMemberResult.NoSuchBookshelf -> notFound()
      UnknownReader                   -> unknownReader()
      AlreadyAMember                  -> problem(CONFLICT, CONFLICT_PROBLEM).asResponse()
    }

  private fun blankName(): ResponseEntity<Any> =
    validationProblem(listOf(ValidationErrorResponse("name", "blank"))).asResponse()

  private fun notFound(): ResponseEntity<Any> =
    problem(NOT_FOUND, NOT_FOUND_PROBLEM).asResponse()

  private fun responseOf(result: AddCopyResult): ResponseEntity<Any> =
    when (result) {
      is Added                                   -> ResponseEntity.status(CREATED).body(AddedCopyResponse.from(result))
      NoSuchBookshelf, NotAnOwner, NoSuchEdition -> notFound()
    }

  private fun unknownReader(): ResponseEntity<Any> =
    validationProblem(listOf(ValidationErrorResponse("readerId", "unknown"))).asResponse()
}

data class ReaderBookshelfResponse(
  val id: String,
  val name: String,
  val role: MembershipRole) {
  companion object {
    fun from(bookshelf: ReaderBookshelf): ReaderBookshelfResponse =
      ReaderBookshelfResponse(bookshelf.id.value.toString(), bookshelf.name, bookshelf.role)
  }
}

data class BookshelfResponse(
  val id: String,
  val name: String) {
  companion object {
    fun from(bookshelf: Bookshelf): BookshelfResponse =
      BookshelfResponse(bookshelf.id.value.toString(), bookshelf.name.value)
  }
}

data class BookshelfWithMembersResponse(
  val id: String,
  val name: String,
  val members: List<MemberResponse>) {
  companion object {
    fun from(found: Found): BookshelfWithMembersResponse =
      BookshelfWithMembersResponse(
        found.bookshelf.id.value.toString(),
        found.bookshelf.name.value,
        found.members.map { MemberResponse.from(it) },
      )
  }
}

data class MemberResponse(
  val id: String,
  val displayName: String,
  val role: MembershipRole) {
  companion object {
    fun from(member: BookshelfMember): MemberResponse =
      MemberResponse(member.readerId.value.toString(), member.displayName, member.role)
  }
}

data class AddedCopyResponse(
  val id: String,
  val bookshelf: ReaderBookshelfResponse,
  val editionId: String,
  val myReading: ReadingResponse?,
  val readings: List<ReaderReadingResponse>,
  val tags: List<TagResponse>,
  val myWish: WishResponse?,
  val wishes: List<ReaderWishResponse>) {
  companion object {
    fun from(added: Added): AddedCopyResponse =
      AddedCopyResponse(
        id = added.copy.copyId.value.toString(),
        bookshelf = ReaderBookshelfResponse.from(added.copy.bookshelf),
        editionId = added.editionId.value.toString(),
        myReading = added.readersView.reading?.let { ReadingResponse.from(it) },
        readings = added.readersView.readings.map { ReaderReadingResponse.from(it) },
        tags = added.readersView.tags.map { TagResponse.from(it) },
        myWish = added.readersView.wish?.let { WishResponse.from(it) },
        wishes = added.readersView.wishes.map { ReaderWishResponse.from(it) },
      )
  }
}

data class CopyResponse(
  val id: String,
  val bookshelf: ReaderBookshelfResponse) {
  companion object {
    fun from(copy: CopyOnBookshelf): CopyResponse =
      CopyResponse(copy.copyId.value.toString(), ReaderBookshelfResponse.from(copy.bookshelf))
  }
}
