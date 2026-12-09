package fr.amory.libris.web.tag

import fr.amory.libris.library.domain.tag.TagName
import fr.amory.libris.web.problem.ValidationErrorResponse

sealed interface TagList {
  data class Names(val names: List<TagName>) : TagList

  data class Refused(val error: ValidationErrorResponse) : TagList

  companion object {
    private const val MOST_TAGS = 10

    fun of(texts: List<String>): TagList {
      if (texts.size > MOST_TAGS) return refused("too-many-tags")
      val names = texts.mapNotNull { TagName.of(it) }
      return if (names.size == texts.size) Names(names) else refused("not-a-tag-name")
    }

    private fun refused(code: String): TagList =
      Refused(ValidationErrorResponse(field = "tags", code = code))
  }
}
