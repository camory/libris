package fr.amory.libris.scenario.dsl

import java.util.UUID

data class Series(
  val id: String?,
  val name: String,
  val editionCount: Int? = null,
  val coverUrl: String? = null,
  val kind: String? = null,
  val sharesName: Boolean? = null)

data class SeriesWithEditions(
  val name: String,
  val editions: List<Edition>,
  val editionCount: Int? = null,
  val kind: String? = null,
  val sharesName: Boolean? = null)

data class SeriesNameKinds(val name: String, val kinds: Set<String>)

fun Reader.series(): List<Series> =
  libris.get(this, "/api/v1/series") { read<List<Series>>(it) }.value

fun Reader.seriesOf(bookshelf: Bookshelf): List<Series> =
  libris.get(this, "/api/v1/series?bookshelf=${bookshelf.id}") { read<List<Series>>(it) }.value

fun Reader.opens(series: Series): Answer<SeriesWithEditions> =
  libris.get(this, "/api/v1/series/${series.id}") { read<SeriesWithEditions>(it) }

fun Libris.unknownSeries() =
  Series(UUID.randomUUID().toString(), "Inconnue")

fun Reader.seriesNames(): List<String> =
  libris.get(this, "/api/v1/series-names") { read<List<String>>(it) }.value

fun Reader.seriesNameKinds(): List<SeriesNameKinds> =
  libris.get(this, "/api/v1/series-name-kinds") { read<List<SeriesNameKinds>>(it) }.value
