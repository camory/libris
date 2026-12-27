package fr.amory.libris.bibliography.domain

enum class Kind {
  BOOK,
  BD,
  MANGA;

  companion object {
    fun of(text: String): Kind? =
      entries.firstOrNull { it.name == text }
  }
}
