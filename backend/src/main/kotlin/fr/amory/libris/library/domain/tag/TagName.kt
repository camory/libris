package fr.amory.libris.library.domain.tag

@JvmInline
value class TagName(val value: String) {
  init {
    require(PATTERN.matches(value)) { "a tag name is 1 to 30 characters, no space first or last" }
  }

  companion object {
    private val PATTERN = Regex("(?U)\\S(.{0,28}\\S)?")

    fun of(text: String): TagName? =
      text.takeIf { PATTERN.matches(it) }?.let { TagName(it) }
  }
}
