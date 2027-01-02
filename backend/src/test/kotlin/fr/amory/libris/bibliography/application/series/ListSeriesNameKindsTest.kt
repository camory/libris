package fr.amory.libris.bibliography.application.series

import fr.amory.libris.bibliography.domain.Kind.BD
import fr.amory.libris.bibliography.domain.Kind.BOOK
import fr.amory.libris.bibliography.domain.Kind.MANGA
import fr.amory.libris.bibliography.domain.series.Series
import fr.amory.libris.bibliography.domain.series.SeriesId
import fr.amory.libris.bibliography.fixture.CarriedSeriesAnswering
import fr.amory.libris.bibliography.fixture.SeriesInMemory
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test

class ListSeriesNameKindsTest {
  @Test
  fun `the name of every series an edition carries is answered with its kinds, none other`() {
    // Given
    val seriesRepository = SeriesInMemory()
    seriesRepository.findOrInsert(Series(SeriesId.new(), "One piece", MANGA))
    val asterix = seriesRepository.findOrInsert(Series(SeriesId.new(), "Astérix", BD))
    val carriedSeries = CarriedSeriesAnswering(mapOf(asterix.id to setOf(BD, BOOK)))
    val listSeriesNameKinds = ListSeriesNameKinds(carriedSeries, seriesRepository)

    // When
    val names = listSeriesNameKinds()

    // Then
    names shouldBe listOf(SeriesNameKinds("Astérix", setOf(BD, BOOK)))
  }

  @Test
  fun `a name two series bear is answered once, with the kinds of both`() {
    // Given
    val manga = Series(SeriesId.new(), "One piece", MANGA)
    val livres = Series(SeriesId.new(), "One piece", BOOK)
    val carriedSeries = CarriedSeriesAnswering(mapOf(manga.id to setOf(MANGA), livres.id to setOf(BOOK)))
    val listSeriesNameKinds = ListSeriesNameKinds(carriedSeries, SeriesInMemory(listOf(manga, livres)))

    // When
    val names = listSeriesNameKinds()

    // Then
    names shouldBe listOf(SeriesNameKinds("One piece", setOf(MANGA, BOOK)))
  }
}
