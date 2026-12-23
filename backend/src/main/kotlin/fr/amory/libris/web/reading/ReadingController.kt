package fr.amory.libris.web.reading

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.application.reading.ListReadings
import fr.amory.libris.library.application.reading.SetReading
import fr.amory.libris.library.application.reading.SetReadingResult
import fr.amory.libris.library.application.reading.SetReadingResult.Forgotten
import fr.amory.libris.library.application.reading.SetReadingResult.Kept
import fr.amory.libris.library.application.reading.SetReadingResult.NoSuchEdition
import fr.amory.libris.library.domain.reader.Reader
import fr.amory.libris.web.catalogue.EditionResponse
import fr.amory.libris.web.problem.NOT_FOUND_PROBLEM
import fr.amory.libris.web.problem.ValidationErrorResponse
import fr.amory.libris.web.problem.asResponse
import fr.amory.libris.web.problem.problem
import fr.amory.libris.web.problem.validationProblem
import fr.amory.libris.web.reading.ReadingValidation.Accepted
import fr.amory.libris.web.reading.ReadingValidation.Refused
import org.springframework.http.HttpStatus.NOT_FOUND
import org.springframework.http.HttpStatus.NO_CONTENT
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
class ReadingController(
  private val setReading: SetReading,
  private val listReadings: ListReadings) {
  @PutMapping("/api/v1/me/readings/{editionId}")
  fun set(
    @AuthenticationPrincipal reader: Reader,
    @PathVariable("editionId") editionId: UUID,
    @RequestBody request: ReadingRequest): ResponseEntity<Any> =
    when (val validation = request.validate()) {
      is Refused  -> validationProblem(validation.errors).asResponse()
      is Accepted -> responseOf(setReading(reader.id, EditionId(editionId), validation.state, validation.rating))
    }

  @GetMapping("/api/v1/me/readings")
  fun list(@AuthenticationPrincipal reader: Reader, @RequestParam("state") state: String?): ResponseEntity<Any> {
    val listed = listedStateOf(state) ?: return notAListedState().asResponse()
    return ResponseEntity.ok(listReadings(reader.id, listed).map { EditionResponse.from(it) })
  }

  private fun responseOf(result: SetReadingResult): ResponseEntity<Any> =
    when (result) {
      is Kept       -> ResponseEntity.status(OK).body(ReadingResponse.from(result.reading))
      Forgotten     -> ResponseEntity.status(NO_CONTENT).build()
      NoSuchEdition -> problem(NOT_FOUND, NOT_FOUND_PROBLEM).asResponse()
    }

  private fun notAListedState(): ProblemDetail =
    validationProblem(listOf(ValidationErrorResponse(field = "state", code = "not-a-listed-state")))
}
