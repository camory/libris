package fr.amory.libris.scenario.dsl

data class Tag(val name: String, val mine: Boolean)

private data class EditionTags(val tags: List<Tag>)

fun Reader.setsTags(vararg names: String, on: Edition): Answer<List<Tag>> =
  libris.put(this, "/api/v1/me/tags/${on.id}", names.toList()) { read<List<Tag>>(it) }

fun Reader.hasSetTags(vararg names: String, on: Edition) {
  setsTags(*names, on = on).value
}

fun Reader.tagsOf(edition: Edition): List<Tag> =
  libris.get(this, "/api/v1/editions/${edition.id}") { read<EditionTags>(it) }.value.tags

fun Reader.tagNames(): List<String> =
  libris.get(this, "/api/v1/tag-names") { read<List<String>>(it) }.value

fun Reader.catalogueOf(tag: String, after: String? = null): CataloguePage =
  libris.get(this, "/api/v1/editions?tag={tag}" + after?.let { "&after=$it" }.orEmpty(), tag) {
    read<CataloguePage>(it)
  }.value

fun Reader.searches(words: String, among: String): SearchPage =
  libris.get(this, "/api/v1/editions?q={words}&tag={tag}", words, among) { read<SearchPage>(it) }.value
