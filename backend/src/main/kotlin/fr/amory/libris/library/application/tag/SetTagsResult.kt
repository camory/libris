package fr.amory.libris.library.application.tag

sealed class SetTagsResult {
  data class Kept(val tags: List<Tag>) : SetTagsResult()

  data object NoSuchEdition : SetTagsResult()
}
