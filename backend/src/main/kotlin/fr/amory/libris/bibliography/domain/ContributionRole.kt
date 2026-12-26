package fr.amory.libris.bibliography.domain

enum class ContributionRole {
  WRITER,
  ARTIST,
  COLOURIST,
  TRANSLATOR;

  companion object {
    fun of(text: String): ContributionRole? =
      entries.firstOrNull { it.name == text }
  }
}
