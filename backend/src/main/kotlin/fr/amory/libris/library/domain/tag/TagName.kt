package fr.amory.libris.library.domain.tag

@JvmInline
value class TagName(val value: String) {
  companion object {
    fun of(text: String): TagName? =
      text.takeIf { it.length <= 30 }?.let { TagName(it) }
  }
}
