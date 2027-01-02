package fr.amory.libris.bibliography.infrastructure.persistence

import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind
import fr.amory.libris.bibliography.domain.Kind.BD
import fr.amory.libris.bibliography.domain.Kind.BOOK
import fr.amory.libris.bibliography.domain.edition.Edition
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.domain.series.Series
import fr.amory.libris.bibliography.domain.series.SeriesId
import fr.amory.libris.bibliography.domain.series.SeriesVolume
import fr.amory.libris.fixture.JdbcSliceTest
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired

@JdbcSliceTest
class JdbcCarriedSeriesTest @Autowired constructor(
  private val carriedSeries: JdbcCarriedSeries,
  private val editions: JdbcEditionRepository,
  private val seriesRepository: JdbcSeriesRepository) {
  @Test
  fun `the series an edition is in is found, not another series`() {
    // Given
    val asterix = seriesRepository.findOrInsert(Series(SeriesId.new(), "Astérix", BD))
    seriesRepository.findOrInsert(Series(SeriesId.new(), "Tintin", BD))
    editions.insert(edition(BD, SeriesVolume(asterix.id, 1)))

    // When
    val found = carriedSeries.findAll()

    // Then
    found shouldBe setOf(asterix.id)
  }

  @Test
  fun `an edition without a series carries none`() {
    // Given
    editions.insert(edition(BD, seriesVolume = null))

    // When
    val found = carriedSeries.findAll()

    // Then
    found shouldBe emptySet()
  }

  @Test
  fun `the kinds of the editions of a series are found, each once, not another series`() {
    // Given
    val asterix = seriesRepository.findOrInsert(Series(SeriesId.new(), "Astérix", BD))
    seriesRepository.findOrInsert(Series(SeriesId.new(), "Tintin", BD))
    editions.insert(edition(BD, SeriesVolume(asterix.id, 1)))
    editions.insert(edition(BD, SeriesVolume(asterix.id, 2)))
    editions.insert(edition(BOOK, SeriesVolume(asterix.id, 3)))

    // When
    val found = carriedSeries.findKinds()

    // Then
    found shouldBe mapOf(asterix.id to setOf(BD, BOOK))
  }

  @Test
  fun `an edition without a series gives no kind`() {
    // Given
    editions.insert(edition(BD, seriesVolume = null))

    // When
    val found = carriedSeries.findKinds()

    // Then
    found shouldBe emptyMap()
  }
}

private fun edition(kind: Kind, seriesVolume: SeriesVolume?): Edition =
  Edition(
    id = EditionId.new(),
    isbn = null,
    kind = kind,
    title = "Astérix le Gaulois",
    subtitle = null,
    contributions = Contributions.of(emptyList()),
    seriesVolume = seriesVolume,
    collection = null,
    publisher = null,
    publicationYear = null,
    language = null,
    pageCount = null,
    summary = null,
    coverName = null,
  )
