package fr.amory.libris.scenario.dsl

import java.util.UUID

data class Series(val id: String?, val name: String)

data class SeriesWithEditions(val name: String, val editions: List<Edition>)

fun Reader.series(): List<Series> =
  libris.get(this, "/api/v1/series") { read<List<Series>>(it) }.value

fun Reader.opens(series: Series): Answer<SeriesWithEditions> =
  libris.get(this, "/api/v1/series/${series.id}") { read<SeriesWithEditions>(it) }

fun Libris.unknownSeries() =
  Series(UUID.randomUUID().toString(), "Inconnue")

fun Reader.seriesNames(): List<String> =
  libris.get(this, "/api/v1/series-names") { read<List<String>>(it) }.value
