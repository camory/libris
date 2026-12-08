package fr.amory.libris.web.tag

import fr.amory.libris.library.domain.tag.TagName
import fr.amory.libris.web.problem.ValidationErrorResponse

private const val MOST_TAGS = 10

fun tagListOf(texts: List<String>): List<TagName>? =
  texts
    .takeIf { it.size <= MOST_TAGS }
    ?.mapNotNull { TagName.of(it) }
    ?.takeIf { it.size == texts.size }

fun tagListErrorOf(texts: List<String>): ValidationErrorResponse =
  ValidationErrorResponse(field = "tags", code = if (texts.size > MOST_TAGS) "too-many-tags" else "not-a-tag-name")
