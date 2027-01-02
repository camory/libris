package fr.amory.libris.bibliography.infrastructure.persistence

import fr.amory.libris.bibliography.domain.Kind.BD
import fr.amory.libris.bibliography.domain.Kind.BOOK
import fr.amory.libris.bibliography.domain.Kind.MANGA
import fr.amory.libris.bibliography.domain.series.Series
import fr.amory.libris.bibliography.domain.series.SeriesId
import fr.amory.libris.fixture.JdbcSliceTest
import io.kotest.matchers.collections.shouldContainExactlyInAnyOrder
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired

@JdbcSliceTest
class JdbcSeriesRepositoryTest @Autowired constructor(private val seriesRepository: JdbcSeriesRepository) {
  @Test
  fun `a series new to Libris is stored under its name and its kind`() {
    // Given
    val series = Series(SeriesId.new(), "One piece", MANGA)

    // When
    val stored = seriesRepository.findOrInsert(series)

    // Then
    stored shouldBe series
    seriesRepository.findById(series.id) shouldBe series
  }

  @Test
  fun `a name Libris knows, in another capitalisation, answers the series stored`() {
    // Given
    val first = Series(SeriesId.new(), "One piece", MANGA)
    seriesRepository.findOrInsert(first)
    val again = Series(SeriesId.new(), "ONE PIECE", MANGA)

    // When
    val stored = seriesRepository.findOrInsert(again)

    // Then
    stored shouldBe first
    seriesRepository.findById(again.id) shouldBe null
  }

  @Test
  fun `a name Libris knows, in other accents, answers the series stored`() {
    // Given
    val first = Series(SeriesId.new(), "Astérix", BD)
    seriesRepository.findOrInsert(first)
    val again = Series(SeriesId.new(), "Asterix", BD)

    // When
    val stored = seriesRepository.findOrInsert(again)

    // Then
    stored shouldBe first
    seriesRepository.findById(again.id) shouldBe null
  }

  @Test
  fun `a name Libris knows, with spaces at its ends, answers the series stored`() {
    // Given
    val first = Series(SeriesId.new(), "Astérix", BD)
    seriesRepository.findOrInsert(first)
    val again = Series(SeriesId.new(), " Astérix ", BD)

    // When
    val stored = seriesRepository.findOrInsert(again)

    // Then
    stored shouldBe first
    seriesRepository.findById(again.id) shouldBe null
  }

  @Test
  fun `a name Libris knows under another kind is stored as a second series`() {
    // Given
    val manga = Series(SeriesId.new(), "One piece", MANGA)
    seriesRepository.findOrInsert(manga)
    val livre = Series(SeriesId.new(), "One piece", BOOK)

    // When
    val stored = seriesRepository.findOrInsert(livre)

    // Then
    stored shouldBe livre
    seriesRepository.findById(manga.id) shouldBe manga
  }

  @Test
  fun `a name matching the own series, in other capitals and accents, respells it`() {
    // Given
    val asterix = seriesRepository.findOrInsert(Series(SeriesId.new(), "Astérix", BD))
    val given = Series(SeriesId.new(), "asterix", BD)

    // When
    val stored = seriesRepository.respellOrFindOrInsert(given, ownSeriesId = asterix.id)

    // Then
    stored shouldBe Series(asterix.id, "asterix", BD)
    seriesRepository.findById(asterix.id) shouldBe Series(asterix.id, "asterix", BD)
    seriesRepository.findById(given.id) shouldBe null
  }

  @Test
  fun `a name matching another series Libris knows leaves it as stored, an own series given`() {
    // Given
    val asterix = seriesRepository.findOrInsert(Series(SeriesId.new(), "Astérix", BD))
    val tintin = seriesRepository.findOrInsert(Series(SeriesId.new(), "Tintin", BD))

    // When
    val stored = seriesRepository.respellOrFindOrInsert(Series(SeriesId.new(), "tintin ", BD), ownSeriesId = asterix.id)

    // Then
    stored shouldBe tintin
    seriesRepository.findById(asterix.id) shouldBe asterix
  }

  @Test
  fun `a name in other capitals, accents and spaces at its ends finds its series of every kind`() {
    // Given
    val albums = seriesRepository.findOrInsert(Series(SeriesId.new(), "Astérix", BD))
    val livres = seriesRepository.findOrInsert(Series(SeriesId.new(), "Astérix", BOOK))
    seriesRepository.findOrInsert(Series(SeriesId.new(), "Tintin", BD))

    // When
    val found = seriesRepository.findByName(" ASTERIX ")

    // Then
    found shouldContainExactlyInAnyOrder listOf(albums, livres)
  }

  @Test
  fun `a respelling reaches the series of that name whatever their kind, none other`() {
    // Given
    val albums = seriesRepository.findOrInsert(Series(SeriesId.new(), "Astérix", BD))
    val livres = seriesRepository.findOrInsert(Series(SeriesId.new(), "Astérix", BOOK))
    val tintin = seriesRepository.findOrInsert(Series(SeriesId.new(), "Tintin", BD))

    // When
    seriesRepository.respell(" ASTERIX ")

    // Then
    seriesRepository.findByIds(listOf(albums.id, livres.id, tintin.id)) shouldContainExactlyInAnyOrder listOf(
      Series(albums.id, " ASTERIX ", BD),
      Series(livres.id, " ASTERIX ", BOOK),
      tintin,
    )
  }

  @Test
  fun `an id no series has finds none`() {
    seriesRepository.findById(SeriesId.new()) shouldBe null
  }

  @Test
  fun `the series of the given ids are read back, none other`() {
    // Given
    val onePiece = seriesRepository.findOrInsert(Series(SeriesId.new(), "One piece", MANGA))
    val tintin = seriesRepository.findOrInsert(Series(SeriesId.new(), "Tintin", BD))
    seriesRepository.findOrInsert(Series(SeriesId.new(), "Naruto", MANGA))

    // When
    val found = seriesRepository.findByIds(listOf(onePiece.id, tintin.id))

    // Then
    found shouldContainExactlyInAnyOrder listOf(onePiece, tintin)
  }

  @Test
  fun `no id finds no series`() {
    // Given
    seriesRepository.findOrInsert(Series(SeriesId.new(), "One piece", MANGA))

    // When
    val found = seriesRepository.findByIds(emptyList())

    // Then
    found shouldBe emptyList()
  }
}
