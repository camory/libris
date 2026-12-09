package fr.amory.libris.library.application.tag

sealed class SetTagsResult {
  data class Kept(val tags: List<HouseholdTag>) : SetTagsResult()

  data object NoSuchEdition : SetTagsResult()
}
