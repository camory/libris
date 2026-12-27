package fr.amory.libris.web.catalogue

import fr.amory.libris.bibliography.application.edition.EditionDetails
import fr.amory.libris.bibliography.domain.Contribution
import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind
import fr.amory.libris.bibliography.domain.Language
import fr.amory.libris.bibliography.domain.SeriesEntry
import fr.amory.libris.web.bookshelf.ContributionRequest
import fr.amory.libris.web.bookshelf.SeriesEntryRequest
import fr.amory.libris.web.catalogue.EditionDetailsValidation.Accepted
import fr.amory.libris.web.catalogue.EditionDetailsValidation.Refused
import fr.amory.libris.web.problem.ValidationErrorResponse

data class EditionDetailsRequest(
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
  val summary: String?) {
  fun validate(): EditionDetailsValidation {
    val checkedContributions = contributions.map { Contribution.of(it.name, it.role) }
    val seriesEntry = series?.let { SeriesEntry.of(it.name, it.volumeNumber) }
    val checkedLanguage = language?.let { Language.of(it) }
    val details = EditionDetails.of(
      kind = kind,
      title = title,
      subtitle = subtitle,
      contributions = Contributions.of(checkedContributions.filterNotNull()),
      series = seriesEntry,
      collection = collection,
      publisher = publisher,
      publicationYear = publicationYear,
      language = checkedLanguage,
      pageCount = pageCount,
      summary = summary,
    )
    val errors = buildList {
      if (details == null) add(ValidationErrorResponse("title", "blank"))
      if (null in checkedContributions) add(ValidationErrorResponse("contributions", "blank"))
      if (series != null && seriesEntry == null) add(ValidationErrorResponse("series", "blank"))
      if (language != null && checkedLanguage == null) add(ValidationErrorResponse("language", "not-a-language"))
      addAll(outOfBounds())
    }
    return if (details != null && errors.isEmpty()) Accepted(details) else Refused(errors)
  }

  private fun outOfBounds() =
    buildList {
      if (publicationYear.isBelowOne()) add(ValidationErrorResponse("publicationYear", "not-positive"))
      if (pageCount.isBelowOne()) add(ValidationErrorResponse("pageCount", "not-positive"))
      if (series?.volumeNumber.isBelowOne()) add(ValidationErrorResponse("series", "not-positive"))
    }
}

sealed interface EditionDetailsValidation {
  data class Accepted(val details: EditionDetails) : EditionDetailsValidation

  data class Refused(val errors: List<ValidationErrorResponse>) : EditionDetailsValidation
}

private fun Int?.isBelowOne() =
  this != null && this < 1
