package fr.amory.libris.scenario.dsl

data class Tag(val name: String, val mine: Boolean)

private data class BookTags(val tags: List<Tag>)

fun Reader.setsTags(vararg names: String, on: Book): Answer<List<Tag>> =
  libris.put(this, "/api/v1/me/tags/${on.id}", names.toList()) { read<List<Tag>>(it) }

fun Reader.hasSetTags(vararg names: String, on: Book) {
  setsTags(*names, on = on).value
}

fun Reader.tagsOf(book: Book): List<Tag> =
  libris.get(this, "/api/v1/books/${book.id}") { read<BookTags>(it) }.value.tags

fun Reader.tagNames(): List<String> =
  libris.get(this, "/api/v1/tag-names") { read<List<String>>(it) }.value

fun Reader.catalogueOf(tag: String, after: String? = null): BookPage =
  libris.get(this, "/api/v1/books?tag={tag}" + after?.let { "&after=$it" }.orEmpty(), tag) {
    read<BookPage>(it)
  }.value

fun Reader.searches(words: String, among: String): SearchPage =
  libris.get(this, "/api/v1/books?q={words}&tag={tag}", words, among) { read<SearchPage>(it) }.value
