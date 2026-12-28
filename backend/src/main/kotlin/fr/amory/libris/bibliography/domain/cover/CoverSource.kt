package fr.amory.libris.bibliography.domain.cover

enum class CoverSource(val label: String, val order: Int) {
  INVENTAIRE("inventaire.io", 1),
  LESLIBRAIRES("leslibraires.fr", 2),
  OPEN_LIBRARY("Open Library", 3),
  BNF("BnF", 4);

  companion object {
    fun of(label: String): CoverSource? =
      entries.firstOrNull { it.label == label }
  }
}
