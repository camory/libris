package fr.amory.libris.scenario.dsl

import java.util.UUID

data class Edition(
  val id: String,
  val isbn13: String?,
  val title: String,
  val subtitle: String?,
  val contributions: Set<Author>,
  val series: SeriesEntry?,
  val copies: List<Copy>,
  val coverUrl: String?)

data class CataloguePage(val editions: List<Edition>, val next: String?)

data class SearchPage(val editions: List<Edition>, val next: String?, val near: Boolean)

fun Reader.catalogue(after: String? = null): CataloguePage =
  libris.get(this, "/api/v1/editions" + after?.let { "?after=$it" }.orEmpty()) { read<CataloguePage>(it) }.value

fun Reader.searches(words: String, after: String? = null): SearchPage =
  libris.get(this, "/api/v1/editions?q={words}" + after?.let { "&after=$it" }.orEmpty(), words) {
    read<SearchPage>(it)
  }.value

fun Reader.catalogueOf(bookshelf: Bookshelf, after: String? = null): CataloguePage =
  libris.get(this, "/api/v1/editions?bookshelf=${bookshelf.id}" + after?.let { "&after=$it" }.orEmpty()) {
    read<CataloguePage>(it)
  }.value

fun Reader.searches(words: String, on: Bookshelf): SearchPage =
  libris.get(this, "/api/v1/editions?q={words}&bookshelf={bookshelf}", words, on.id) { read<SearchPage>(it) }.value

fun Reader.editionOf(isbn: String): Edition =
  catalogue().editions.single { it.isbn13 == isbn }

fun Reader.catalogueRowsOf(titles: List<String>): List<Edition> =
  catalogue().editions.let { rows -> titles.map { title -> rows.single { it.title == title } } }

fun Reader.opens(edition: Edition): Answer<Edition> =
  libris.get(this, "/api/v1/editions/${edition.id}") { read<Edition>(it) }

fun Reader.saves(edition: Edition, edited: EditionDetails): Answer<Edition> =
  libris.put(this, "/api/v1/editions/${edition.id}", edited) { read<Edition>(it) }

fun Reader.hasSaved(edition: Edition, edited: EditionDetails): Edition =
  saves(edition, edited).value

fun Libris.unknownEdition() =
  Edition(
    id = UUID.randomUUID().toString(),
    isbn13 = null,
    title = "Inconnu",
    subtitle = null,
    contributions = emptySet(),
    series = null,
    copies = emptyList(),
    coverUrl = null,
  )

fun Reader.seesCoverOf(isbn: String): String? =
  editionOf(isbn).coverUrl

fun Reader.awaitsCoverOf(isbn: String): String {
  await { seesCoverOf(isbn) != null }
  return checkNotNull(seesCoverOf(isbn))
}
