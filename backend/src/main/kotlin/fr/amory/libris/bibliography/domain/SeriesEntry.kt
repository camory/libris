package fr.amory.libris.bibliography.domain

import java.text.Normalizer
import java.text.Normalizer.Form.NFD

data class SeriesEntry(
  val name: String,
  val volumeNumber: Int?) {
  init {
    require(name.isNotBlank()) { "a series entry needs a name" }
  }

  fun isNamed(text: String): Boolean =
    folded(text) == folded(name)

  companion object {
    fun of(name: String?, volumeNumber: Int?): SeriesEntry? =
      name?.takeUnless { it.isBlank() }?.let { SeriesEntry(it, volumeNumber) }
  }
}

private fun folded(name: String): String =
  Normalizer
    .normalize(name, NFD)
    .replace(COMBINING_MARKS, "")
    .lowercase()
    .trim(' ')

private val COMBINING_MARKS = Regex("\\p{Mn}")
