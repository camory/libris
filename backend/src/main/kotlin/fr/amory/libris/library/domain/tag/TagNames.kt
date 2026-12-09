package fr.amory.libris.library.domain.tag

@JvmInline
value class TagNames private constructor(private val all: List<TagName>) : Iterable<TagName> {
  override fun iterator(): Iterator<TagName> =
    all.iterator()

  companion object {
    fun of(names: List<TagName>): TagNames? =
      names
        .takeIf { it.isNotEmpty() }
        ?.let { TagNames(it) }
  }
}
