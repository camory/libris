package fr.amory.libris.scenario.dsl

fun Reader.latestBooks(): List<Book> =
  libris.get(this, "/api/v1/me/latest-books") { read<List<Book>>(it) }.value
