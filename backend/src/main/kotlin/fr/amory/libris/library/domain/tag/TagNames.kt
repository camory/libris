package fr.amory.libris.library.domain.tag

import java.text.Normalizer
import java.text.Normalizer.Form.NFD

@JvmInline
value class TagNames private constructor(private val all: Set<TagName>) : Iterable<TagName> {
  override fun iterator(): Iterator<TagName> =
    all.iterator()

  companion object {
    private const val MOST_NAMES = 10

    fun of(names: List<TagName>): TagNames? =
      names
        .distinctBy { folded(it.value) }
        .toSet()
        .takeIf { it.size in 1..MOST_NAMES }
        ?.let { TagNames(it) }
  }
}

private fun folded(name: String): String =
  Normalizer
    .normalize(name, NFD)
    .replace(COMBINING_MARKS, "")
    .lowercase()
    .replace("œ", "oe")
    .replace("æ", "ae")

private val COMBINING_MARKS = Regex("\\p{Mn}")
