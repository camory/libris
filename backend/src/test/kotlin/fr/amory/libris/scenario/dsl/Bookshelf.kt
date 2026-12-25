package fr.amory.libris.scenario.dsl

data class NewEdition(
  val isbn13: String,
  val kind: String,
  val title: String,
  val subtitle: String? = null,
  val contributions: List<Author> = emptyList(),
  val series: SeriesEntry? = null,
  val collection: String? = null,
  val publisher: String? = null,
  val publicationYear: Int? = null,
  val language: String? = null,
  val pageCount: Int? = null,
  val summary: String? = null,
  val coverSource: String? = null)

data class NewEditionWithoutIsbn(
  val kind: String,
  val title: String,
  val subtitle: String? = null,
  val contributions: List<Author> = emptyList(),
  val series: SeriesEntry? = null,
  val collection: String? = null,
  val publisher: String? = null,
  val publicationYear: Int? = null,
  val language: String? = null,
  val pageCount: Int? = null,
  val summary: String? = null,
  val coverSource: String? = null) {
  val isbn13: String? = null
}

data class Copy(val id: String, val bookshelf: Bookshelf)

data class AddedCopy(
  val id: String,
  val bookshelf: Bookshelf,
  val editionId: String,
  val myReading: Reading?,
  val readings: List<ReaderReading>,
  val tags: List<Tag>)

fun Reader.adds(edition: NewEdition, to: Bookshelf): Answer<AddedCopy> =
  libris.post(this, "/api/v1/bookshelves/${to.id}/copies", edition) { read<AddedCopy>(it) }

fun Reader.adds(edition: NewEditionWithoutIsbn, to: Bookshelf): Answer<AddedCopy> =
  libris.post(this, "/api/v1/bookshelves/${to.id}/copies", edition) { read<AddedCopy>(it) }

fun Reader.hasAdded(edition: NewEditionWithoutIsbn, to: Bookshelf): Copy =
  adds(edition, to).value.let { Copy(it.id, it.bookshelf) }

fun Reader.hasAdded(edition: NewEdition, to: Bookshelf): Copy =
  adds(edition, to).value.let { Copy(it.id, it.bookshelf) }

fun Reader.hasAdded(vararg editions: NewEdition, to: Bookshelf): List<Copy> =
  editions.map { hasAdded(it, to) }
