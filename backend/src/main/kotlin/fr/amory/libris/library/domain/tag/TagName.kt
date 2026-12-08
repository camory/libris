package fr.amory.libris.library.domain.tag

@JvmInline
value class TagName(val value: String) {
  companion object {
    fun of(text: String): TagName? =
      TagName(text)
  }
}
