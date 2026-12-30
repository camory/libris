package fr.amory.libris.bibliography.domain.cover

import fr.amory.libris.bibliography.domain.Isbn

class CoverFetches private constructor(private val all: List<CoverFetch>) {
  fun coverFor(isbn: Isbn, chosenSource: CoverSource?): FetchedCover? =
    askedFor(chosenSource).firstNotNullOfOrNull { fetchedFrom(it, isbn) }

  private fun askedFor(chosenSource: CoverSource?): List<CoverFetch> =
    chosenSource
      ?.let { source -> all.filter { it.coverSource == source } }
      ?: all

  private fun fetchedFrom(coverFetch: CoverFetch, isbn: Isbn): FetchedCover? =
    coverFetch
      .coverFor(isbn)
      ?.normalised()
      ?.let { FetchedCover(coverFetch.coverSource, it) }

  companion object {
    fun of(fetches: List<CoverFetch>): CoverFetches =
      CoverFetches(fetches.sortedBy { it.coverSource.order })
  }
}
