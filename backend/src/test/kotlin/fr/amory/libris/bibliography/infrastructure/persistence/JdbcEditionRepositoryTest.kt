package fr.amory.libris.bibliography.infrastructure.persistence

import fr.amory.libris.bibliography.domain.Contribution
import fr.amory.libris.bibliography.domain.ContributionRole.ARTIST
import fr.amory.libris.bibliography.domain.ContributionRole.TRANSLATOR
import fr.amory.libris.bibliography.domain.ContributionRole.WRITER
import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind.BD
import fr.amory.libris.bibliography.domain.Kind.MANGA
import fr.amory.libris.bibliography.domain.Language
import fr.amory.libris.bibliography.domain.cover.CoverName
import fr.amory.libris.bibliography.domain.edition.Edition
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.domain.series.Series
import fr.amory.libris.bibliography.domain.series.SeriesId
import fr.amory.libris.bibliography.domain.series.SeriesVolume
import fr.amory.libris.bibliography.fixture.isbnOf
import fr.amory.libris.fixture.JdbcSliceTest
import io.kotest.assertions.throwables.shouldThrow
import io.kotest.matchers.collections.shouldContainExactlyInAnyOrder
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.dao.DataIntegrityViolationException
import org.springframework.jdbc.core.simple.JdbcClient

private const val ONE_PIECE = "9782723488525"
private const val ONE_PIECE_TOME_TWO = "9782723489898"

@JdbcSliceTest
class JdbcEditionRepositoryTest @Autowired constructor(
  private val editions: JdbcEditionRepository,
  private val seriesRepository: JdbcSeriesRepository,
  private val jdbcClient: JdbcClient) {
  @BeforeEach
  fun storeTheSeries() {
    seriesRepository.findOrInsert(ONE_PIECE_SERIES)
    seriesRepository.findOrInsert(ONE_PIECE_COLOR_SERIES)
  }

  @Test
  fun `an inserted edition is read back whole by its ISBN-13`() {
    // Given
    val edition = onePieceTomeOne()

    // When
    editions.insert(edition)

    // Then
    editions.findByIsbn(isbnOf(ONE_PIECE)) shouldBe edition
  }

  @Test
  fun `an edition whose optional fields are all absent is read back whole`() {
    // Given
    val edition = bare(onePieceTomeOne())

    // When
    editions.insert(edition)

    // Then
    editions.findByIsbn(isbnOf(ONE_PIECE)) shouldBe edition
  }

  @Test
  fun `an author named again in another capitalisation is not doubled`() {
    // Given
    val first = onePieceTomeOne()
    val second = first.copy(
      id = EditionId.new(),
      isbn = isbnOf(ONE_PIECE_TOME_TWO),
      title = "Aux prises avec Baggy et ses hommes",
      contributions = Contributions.of(
        listOf(Contribution("EIICHIRO ODA", WRITER), Contribution("akiko indei", TRANSLATOR)),
      ),
      seriesVolume = SeriesVolume(ONE_PIECE_SERIES.id, 2),
    )
    editions.insert(first)

    // When
    editions.insert(second)

    // Then
    rowsOf("author") shouldBe 2
    editions.findByIsbn(isbnOf(ONE_PIECE_TOME_TWO)) shouldBe second.copy(contributions = first.contributions)
  }

  @Test
  fun `an author named again in other accents is not doubled`() {
    // Given
    val first = onePieceTomeOne()
    val second = first.copy(
      id = EditionId.new(),
      isbn = isbnOf(ONE_PIECE_TOME_TWO),
      title = "Aux prises avec Baggy et ses hommes",
      contributions = Contributions.of(
        listOf(Contribution("Eiichirō Oda", WRITER), Contribution("Akiko Indei", TRANSLATOR)),
      ),
      seriesVolume = SeriesVolume(ONE_PIECE_SERIES.id, 2),
    )
    editions.insert(first)

    // When
    editions.insert(second)

    // Then
    rowsOf("author") shouldBe 2
    editions.findByIsbn(isbnOf(ONE_PIECE_TOME_TWO)) shouldBe second.copy(contributions = first.contributions)
  }

  @Test
  fun `an author named again with spaces at its ends is not doubled`() {
    // Given
    val first = onePieceTomeOne()
    val second = first.copy(
      id = EditionId.new(),
      isbn = isbnOf(ONE_PIECE_TOME_TWO),
      title = "Aux prises avec Baggy et ses hommes",
      contributions = Contributions.of(
        listOf(Contribution(" Eiichiro Oda ", WRITER), Contribution("Akiko Indei", TRANSLATOR)),
      ),
      seriesVolume = SeriesVolume(ONE_PIECE_SERIES.id, 2),
    )
    editions.insert(first)

    // When
    editions.insert(second)

    // Then
    rowsOf("author") shouldBe 2
    editions.findByIsbn(isbnOf(ONE_PIECE_TOME_TWO)) shouldBe second.copy(contributions = first.contributions)
  }

  @Test
  fun `two names of one role the index matches are linked once`() {
    // Given
    val edition = onePieceTomeOne().copy(
      contributions = Contributions.of(listOf(Contribution("Jo Nesbø", WRITER), Contribution("Jo Nesbo", WRITER))),
    )

    // When
    editions.insert(edition)

    // Then
    editions.findByIsbn(isbnOf(ONE_PIECE)) shouldBe
      edition.copy(contributions = Contributions.of(listOf(Contribution("Jo Nesbø", WRITER))))
  }

  @Test
  fun `two editions without an ISBN stand beside each other`() {
    // Given
    val first = onePieceTomeOne().copy(isbn = null)
    editions.insert(first)

    // When
    editions.insert(first.copy(id = EditionId.new(), title = "Aux prises avec Baggy et ses hommes"))

    // Then
    rowsOf("edition") shouldBe 2
  }

  @Test
  fun `a second edition on an ISBN-13 Libris holds is refused`() {
    // Given
    val edition = onePieceTomeOne()
    editions.insert(edition)

    // When
    val again = edition.copy(id = EditionId.new(), title = "Aux prises avec Baggy et ses hommes")

    // Then
    shouldThrow<DataIntegrityViolationException> { editions.insert(again) }
  }

  @Test
  fun `an ISBN-13 Libris does not hold finds no edition`() {
    editions.findByIsbn(isbnOf(ONE_PIECE_TOME_TWO)) shouldBe null
  }

  @Test
  fun `a stored language of another shape is refused when read`() {
    // Given
    val edition = onePieceTomeOne()
    editions.insert(edition)
    jdbcClient
      .sql("UPDATE edition SET language = 'fre' WHERE edition.id = :id")
      .param("id", edition.id.value)
      .update()

    // When / Then
    shouldThrow<IllegalArgumentException> { editions.findByIsbn(isbnOf(ONE_PIECE)) }
  }

  @Test
  fun `the editions of the given ids are read back whole, none other`() {
    // Given
    val tomeOne = onePieceTomeOne()
    val tomeTwo = tomeOne.copy(
      id = EditionId.new(),
      isbn = isbnOf(ONE_PIECE_TOME_TWO),
      title = "Aux prises avec Baggy et ses hommes",
      seriesVolume = SeriesVolume(ONE_PIECE_SERIES.id, 2),
    )
    val tomeThree = bare(tomeOne).copy(id = EditionId.new(), isbn = null, title = "Le serment")
    editions.insert(tomeOne)
    editions.insert(tomeTwo)
    editions.insert(tomeThree)

    // When
    val found = editions.findByIds(listOf(tomeOne.id, tomeTwo.id))

    // Then
    found shouldContainExactlyInAnyOrder listOf(tomeOne, tomeTwo)
  }

  @Test
  fun `an updated edition is read back whole`() {
    // Given
    val edition = onePieceTomeOne()
    editions.insert(edition)
    val updated = edition.copy(
      isbn = isbnOf(ONE_PIECE_TOME_TWO),
      kind = BD,
      title = "Aux prises avec Baggy et ses hommes",
      subtitle = "Le clown",
      contributions = Contributions.of(listOf(Contribution("Eiichiro Oda", ARTIST))),
      seriesVolume = SeriesVolume(ONE_PIECE_COLOR_SERIES.id, 2),
      collection = "Edition originale",
      publisher = "Glénat Manga",
      publicationYear = 2014,
      language = Language("ja"),
      pageCount = 192,
      summary = "Luffy affronte Baggy le clown.",
      coverName = CoverName("34d6e7d99cec5b0922b9eccfeb03748ab2b4db9934d6e7d99cec5b0922b9eccf"),
    )

    // When
    editions.update(updated)

    // Then
    editions.findByIsbn(isbnOf(ONE_PIECE_TOME_TWO)) shouldBe updated
  }

  @Test
  fun `an update leaves the other editions alone`() {
    // Given
    val tomeOne = onePieceTomeOne()
    val tomeTwo = tomeOne.copy(
      id = EditionId.new(),
      isbn = isbnOf(ONE_PIECE_TOME_TWO),
      title = "Aux prises avec Baggy et ses hommes",
      seriesVolume = SeriesVolume(ONE_PIECE_SERIES.id, 2),
    )
    editions.insert(tomeOne)
    editions.insert(tomeTwo)

    // When
    editions.update(tomeOne.copy(title = "Le début de l'aventure", contributions = Contributions.of(emptyList())))

    // Then
    editions.findByIsbn(isbnOf(ONE_PIECE_TOME_TWO)) shouldBe tomeTwo
  }

  @Test
  fun `an update naming the edition's own author in other capitals respells that author for every edition`() {
    // Given
    val tomeOne = onePieceTomeOne()
    val tomeTwo = tomeOne.copy(
      id = EditionId.new(),
      isbn = isbnOf(ONE_PIECE_TOME_TWO),
      title = "Aux prises avec Baggy et ses hommes",
      seriesVolume = SeriesVolume(ONE_PIECE_SERIES.id, 2),
    )
    editions.insert(tomeOne)
    editions.insert(tomeTwo)
    val respelled = Contributions.of(
      listOf(Contribution("EIICHIRO ODA", WRITER), Contribution("Akiko Indei", TRANSLATOR)),
    )

    // When
    editions.update(tomeOne.copy(contributions = respelled))

    // Then
    editions.findByIsbn(isbnOf(ONE_PIECE_TOME_TWO)) shouldBe tomeTwo.copy(contributions = respelled)
    rowsOf("author") shouldBe 2
  }

  @Test
  fun `an update naming another author Libris knows leaves that author as stored`() {
    // Given
    val tomeOne = onePieceTomeOne().copy(
      contributions = Contributions.of(listOf(Contribution("Eiichiro Oda", WRITER))),
    )
    val tomeTwo = tomeOne.copy(
      id = EditionId.new(),
      isbn = isbnOf(ONE_PIECE_TOME_TWO),
      title = "Aux prises avec Baggy et ses hommes",
      contributions = Contributions.of(listOf(Contribution("Akiko Indei", TRANSLATOR))),
      seriesVolume = SeriesVolume(ONE_PIECE_SERIES.id, 2),
    )
    editions.insert(tomeOne)
    editions.insert(tomeTwo)

    // When
    editions.update(
      tomeOne.copy(
        contributions = Contributions.of(
          listOf(Contribution("Eiichiro Oda", WRITER), Contribution("akiko indei", TRANSLATOR)),
        ),
      ),
    )

    // Then
    editions.findByIsbn(isbnOf(ONE_PIECE))?.contributions?.toList() shouldContainExactlyInAnyOrder
      listOf(Contribution("Eiichiro Oda", WRITER), Contribution("Akiko Indei", TRANSLATOR))
    editions.findByIsbn(isbnOf(ONE_PIECE_TOME_TWO)) shouldBe tomeTwo
  }

  @Test
  fun `an update naming the edition's own author under another role respells that author`() {
    // Given
    val tomeOne = onePieceTomeOne()
    val tomeTwo = tomeOne.copy(
      id = EditionId.new(),
      isbn = isbnOf(ONE_PIECE_TOME_TWO),
      title = "Aux prises avec Baggy et ses hommes",
      seriesVolume = SeriesVolume(ONE_PIECE_SERIES.id, 2),
    )
    editions.insert(tomeOne)
    editions.insert(tomeTwo)

    // When
    editions.update(
      tomeOne.copy(
        contributions = Contributions.of(
          listOf(Contribution("EIICHIRO ODA", ARTIST), Contribution("Akiko Indei", TRANSLATOR)),
        ),
      ),
    )

    // Then
    editions.findByIsbn(isbnOf(ONE_PIECE_TOME_TWO))?.contributions?.toList() shouldContainExactlyInAnyOrder
      listOf(Contribution("EIICHIRO ODA", WRITER), Contribution("Akiko Indei", TRANSLATOR))
  }

  @Test
  fun `an update leaves the edition's tag text as it was`() {
    // Given
    val edition = onePieceTomeOne()
    editions.insert(edition)
    jdbcClient
      .sql("UPDATE edition SET tag_text = 'policier' WHERE edition.id = :id")
      .param("id", edition.id.value)
      .update()

    // When
    editions.update(edition.copy(title = "Le début de l'aventure"))

    // Then
    tagTextOf(edition) shouldBe "policier"
  }

  @Test
  fun `no id finds no edition`() {
    // Given
    editions.insert(onePieceTomeOne())

    // When
    val found = editions.findByIds(emptyList())

    // Then
    found shouldBe emptyList()
  }

  private fun rowsOf(table: String): Int =
    jdbcClient.sql("SELECT COUNT(*) FROM $table").query(Int::class.java).single()

  private fun bare(edition: Edition): Edition =
    edition.copy(
      subtitle = null,
      contributions = Contributions.of(emptyList()),
      seriesVolume = null,
      collection = null,
      publisher = null,
      publicationYear = null,
      language = null,
      pageCount = null,
      summary = null,
      coverName = null,
    )

  private fun onePieceTomeOne(): Edition =
    Edition(
      id = EditionId.new(),
      isbn = isbnOf(ONE_PIECE),
      kind = MANGA,
      title = "Romance dawn",
      subtitle = "À l'aube d'une grande aventure",
      contributions = Contributions.of(
        listOf(Contribution("Akiko Indei", TRANSLATOR), Contribution("Eiichiro Oda", WRITER)),
      ),
      seriesVolume = SeriesVolume(ONE_PIECE_SERIES.id, 1),
      collection = "Shonen manga",
      publisher = "Glénat",
      publicationYear = 2013,
      language = Language("fr"),
      pageCount = 208,
      summary = "Luffy prend la mer pour devenir le roi des pirates.",
      coverName = CoverName("9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08"),
    )

  private fun tagTextOf(edition: Edition): String? =
    jdbcClient
      .sql("SELECT edition.tag_text FROM edition WHERE edition.id = :id")
      .param("id", edition.id.value)
      .query(String::class.java)
      .optional()
      .orElse(null)
}

private val ONE_PIECE_SERIES = Series(SeriesId.new(), "One piece", MANGA)

private val ONE_PIECE_COLOR_SERIES = Series(SeriesId.new(), "One piece Color", BD)
