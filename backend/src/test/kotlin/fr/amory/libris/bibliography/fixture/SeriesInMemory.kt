package fr.amory.libris.bibliography.fixture

import fr.amory.libris.bibliography.domain.series.Series
import fr.amory.libris.bibliography.domain.series.SeriesId
import fr.amory.libris.bibliography.domain.series.SeriesRepository

class SeriesInMemory(series: List<Series> = emptyList()) : SeriesRepository {
  private val storedSeries = series.toMutableList()

  val stored: List<Series> get() = storedSeries.toList()

  override fun findOrInsert(series: Series): Series =
    storedSeries.find { it.name.lowercase() == series.name.lowercase() && it.kind == series.kind }
      ?: series.also { storedSeries += it }

  override fun respellOrFindOrInsert(series: Series, ownSeriesId: SeriesId?): Series {
    val found = findOrInsert(series)
    if (found.id != ownSeriesId) {
      return found
    }
    val respelled = found.copy(name = series.name)
    storedSeries[storedSeries.indexOf(found)] = respelled
    return respelled
  }

  override fun findByName(name: String): List<Series> =
    storedSeries.filter { it.name.lowercase() == name.lowercase() }

  override fun respell(name: String) =
    storedSeries.replaceAll { if (it.name.lowercase() == name.lowercase()) it.copy(name = name) else it }

  override fun findById(seriesId: SeriesId): Series? =
    storedSeries.find { it.id == seriesId }

  override fun findByIds(seriesIds: List<SeriesId>): List<Series> =
    storedSeries.filter { it.id in seriesIds }
}
