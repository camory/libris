package fr.amory.libris.scenario.dsl

fun Reader.latestEditions(): List<Edition> =
  libris.get(this, "/api/v1/me/latest-editions") { read<List<Edition>>(it) }.value
