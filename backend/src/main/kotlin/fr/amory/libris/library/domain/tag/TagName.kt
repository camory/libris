package fr.amory.libris.library.domain.tag

@JvmInline
value class TagName(val value: String) {
  companion object {
    private val PATTERN = Regex("\\S.{0,29}")

    fun of(text: String): TagName? =
      text.takeIf { PATTERN.matches(it) }?.let { TagName(it) }
  }
}
