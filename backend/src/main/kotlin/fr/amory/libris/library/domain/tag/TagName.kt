package fr.amory.libris.library.domain.tag

@JvmInline
value class TagName(val value: String) {
  companion object {
    private const val LONGEST = 30

    fun of(text: String): TagName? =
      text.takeIf { it.length <= LONGEST }?.let { TagName(it) }
  }
}
