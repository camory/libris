package fr.amory.libris.web.bookshelf

import fr.amory.libris.bibliography.application.edition.NewEdition
import fr.amory.libris.bibliography.domain.ContributionRole
import fr.amory.libris.bibliography.domain.Kind
import fr.amory.libris.bibliography.domain.cover.CoverSource
import fr.amory.libris.web.bookshelf.NewEditionValidation.Accepted
import fr.amory.libris.web.bookshelf.NewEditionValidation.Refused
import fr.amory.libris.web.catalogue.EditionDetailsRequest
import fr.amory.libris.web.catalogue.EditionDetailsValidation
import fr.amory.libris.web.isbn.isbn13Of
import fr.amory.libris.web.problem.ValidationErrorResponse

sealed interface NewEditionValidation {
  data class Accepted(val newEdition: NewEdition) : NewEditionValidation

  data class Refused(val errors: List<ValidationErrorResponse>) : NewEditionValidation
}

data class ContributionRequest(
  val name: String,
  val role: ContributionRole)

data class SeriesEntryRequest(
  val name: String,
  val volumeNumber: Int?)

data class NewEditionRequest(
  val isbn13: String?,
  val kind: Kind,
  val title: String,
  val subtitle: String?,
  val contributions: List<ContributionRequest>,
  val series: SeriesEntryRequest?,
  val collection: String?,
  val publisher: String?,
  val publicationYear: Int?,
  val language: String?,
  val pageCount: Int?,
  val summary: String?,
  val coverSource: String?) {
  fun validate(): NewEditionValidation {
    val isbn = isbn13?.let { isbn13Of(it) }
    val validation = editionDetails().validate()
    val errors = buildList {
      if (isbn13 != null && isbn == null) add(ValidationErrorResponse("isbn13", "not-an-isbn"))
      if (validation is EditionDetailsValidation.Refused) addAll(validation.errors)
    }
    return if (validation is EditionDetailsValidation.Accepted && errors.isEmpty()) {
      Accepted(NewEdition(isbn, validation.details, coverSource?.let { CoverSource.of(it) }))
    } else {
      Refused(errors)
    }
  }

  private fun editionDetails(): EditionDetailsRequest =
    EditionDetailsRequest(
      kind = kind,
      title = title,
      subtitle = subtitle,
      contributions = contributions,
      series = series,
      collection = collection,
      publisher = publisher,
      publicationYear = publicationYear,
      language = language,
      pageCount = pageCount,
      summary = summary,
    )
}
