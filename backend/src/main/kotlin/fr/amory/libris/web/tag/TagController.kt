package fr.amory.libris.web.tag

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.application.tag.ListTagNames
import fr.amory.libris.library.application.tag.SetTags
import fr.amory.libris.library.application.tag.SetTagsResult
import fr.amory.libris.library.application.tag.SetTagsResult.Kept
import fr.amory.libris.library.application.tag.SetTagsResult.NoSuchEdition
import fr.amory.libris.library.domain.reader.Reader
import fr.amory.libris.web.problem.NOT_FOUND_PROBLEM
import fr.amory.libris.web.problem.asResponse
import fr.amory.libris.web.problem.problem
import fr.amory.libris.web.problem.validationProblem
import fr.amory.libris.web.tag.TagList.Names
import fr.amory.libris.web.tag.TagList.Refused
import org.springframework.http.HttpStatus.NOT_FOUND
import org.springframework.http.HttpStatus.OK
import org.springframework.http.ResponseEntity
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RestController
import java.util.UUID

@RestController
class TagController(
  private val setTags: SetTags,
  private val listTagNames: ListTagNames) {
  @PutMapping("/api/v1/me/tags/{editionId}")
  fun set(
    @AuthenticationPrincipal reader: Reader,
    @PathVariable("editionId") editionId: UUID,
    @RequestBody texts: List<String>): ResponseEntity<Any> =
    when (val tagList = TagList.of(texts)) {
      is Refused -> validationProblem(listOf(tagList.error)).asResponse()
      is Names   -> responseOf(setTags(reader.id, EditionId(editionId), tagList.names))
    }

  @GetMapping("/api/v1/tag-names")
  fun names(@AuthenticationPrincipal reader: Reader): List<String> =
    listTagNames(reader.id).map { it.value }

  private fun responseOf(result: SetTagsResult): ResponseEntity<Any> =
    when (result) {
      is Kept       -> ResponseEntity.status(OK).body(result.tags.map { TagResponse.from(it) })
      NoSuchEdition -> problem(NOT_FOUND, NOT_FOUND_PROBLEM).asResponse()
    }
}
