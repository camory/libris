package fr.amory.libris.library.domain.tag

@JvmInline
value class TagNames private constructor(private val all: List<TagName>) : Iterable<TagName> {
  override fun iterator(): Iterator<TagName> =
    all.iterator()

  companion object {
    private const val MOST_NAMES = 10

    fun of(names: List<TagName>): TagNames? =
      names
        .distinct()
        .takeIf { it.size in 1..MOST_NAMES }
        ?.let { TagNames(it) }
  }
}
