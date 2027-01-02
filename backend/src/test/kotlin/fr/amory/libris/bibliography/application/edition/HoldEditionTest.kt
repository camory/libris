package fr.amory.libris.bibliography.application.edition

import fr.amory.libris.bibliography.domain.Contribution
import fr.amory.libris.bibliography.domain.ContributionRole.ARTIST
import fr.amory.libris.bibliography.domain.ContributionRole.WRITER
import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind.BOOK
import fr.amory.libris.bibliography.domain.Kind.MANGA
import fr.amory.libris.bibliography.domain.Language
import fr.amory.libris.bibliography.domain.SeriesEntry
import fr.amory.libris.bibliography.domain.cover.AwaitedCover
import fr.amory.libris.bibliography.domain.cover.CoverName
import fr.amory.libris.bibliography.domain.cover.CoverSource.INVENTAIRE
import fr.amory.libris.bibliography.domain.cover.CoverSource.OPEN_LIBRARY
import fr.amory.libris.bibliography.domain.edition.Edition
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.domain.series.Series
import fr.amory.libris.bibliography.domain.series.SeriesId
import fr.amory.libris.bibliography.domain.series.SeriesVolume
import fr.amory.libris.bibliography.fixture.AwaitedCoversInMemory
import fr.amory.libris.bibliography.fixture.CoverWorkerObserving
import fr.amory.libris.bibliography.fixture.EditionsInMemory
import fr.amory.libris.bibliography.fixture.SeriesInMemory
import fr.amory.libris.bibliography.fixture.isbnOf
import fr.amory.libris.fixture.Transaction
import fr.amory.libris.fixture.TransactionsObserving
import io.kotest.matchers.collections.shouldBeEmpty
import io.kotest.matchers.shouldBe
import io.kotest.matchers.shouldNotBe
import org.junit.jupiter.api.Test
import org.springframework.transaction.support.TransactionOperations.withoutTransaction

class HoldEditionTest {
  private val editions = EditionsInMemory()
  private val seriesRepository = SeriesInMemory()
  private val awaitedCovers = AwaitedCoversInMemory()
  private val coverWorker = CoverWorkerObserving {}
  private val editEdition = EditEdition(editions, seriesRepository, withoutTransaction())
  private val holdEdition =
    HoldEdition(editions, seriesRepository, awaitedCovers, coverWorker, withoutTransaction(), editEdition)

  @Test
  fun `Libris lacking the ISBN gains the edition`() {
    // When
    val edition = holdEdition(onePieceTomeOne())

    // Then
    edition shouldBe Edition(
      id = edition.id,
      isbn = isbnOf(ONE_PIECE),
      kind = MANGA,
      title = "Romance dawn",
      subtitle = "À l'aube d'une grande aventure",
      contributions = Contributions.of(listOf(Contribution("Eiichiro Oda", WRITER))),
      seriesVolume = SeriesVolume(seriesRepository.stored.single().id, 1),
      collection = "Shonen manga",
      publisher = "Glénat",
      publicationYear = 2013,
      language = Language("fr"),
      pageCount = 208,
      summary = "Luffy prend la mer pour devenir le roi des pirates.",
      coverName = null,
    )
    editions.stored shouldBe listOf(edition)
  }

  @Test
  fun `the edition Libris gains refers to the series of its name`() {
    // When
    val edition = holdEdition(onePieceTomeOne())

    // Then
    val series = seriesRepository.stored.single()
    series shouldBe Series(series.id, "One piece", MANGA)
    edition.seriesVolume shouldBe SeriesVolume(series.id, 1)
  }

  @Test
  fun `a series name Libris knows, in another capitalisation, reaches the stored series`() {
    // Given
    val stored = seriesRepository.findOrInsert(Series(SeriesId.new(), "One piece", MANGA))

    // When
    val edition = holdEdition(onePieceTomeOne(series = SeriesEntry("ONE PIECE", 1)))

    // Then
    edition.seriesVolume shouldBe SeriesVolume(stored.id, 1)
    seriesRepository.stored shouldBe listOf(stored)
  }

  @Test
  fun `a series name Libris knows under another kind alone gives its spelling to the new series`() {
    // Given
    val livres = seriesRepository.findOrInsert(Series(SeriesId.new(), "One piece", BOOK))

    // When
    val edition = holdEdition(onePieceTomeOne(series = SeriesEntry("ONE PIECE", 1)))

    // Then
    val mangas = seriesRepository.stored.single { it.kind == MANGA }
    mangas shouldBe Series(mangas.id, "One piece", MANGA)
    seriesRepository.stored shouldBe listOf(livres, mangas)
    edition.seriesVolume shouldBe SeriesVolume(mangas.id, 1)
  }

  @Test
  fun `an ISBN Libris holds reaches the existing edition`() {
    // Given
    val held = holdEdition(onePieceTomeOne())

    // When
    val edition = holdEdition(onePieceTomeOne())

    // Then
    edition shouldBe held
    editions.stored shouldBe listOf(held)
  }

  @Test
  fun `an ISBN Libris holds is written with the fields sent, its id, ISBN and cover name kept`() {
    // Given
    val held = Edition(
      id = EditionId.new(),
      isbn = isbnOf(ONE_PIECE),
      kind = BOOK,
      title = "One piece",
      subtitle = "Tome 1",
      contributions = Contributions.of(listOf(Contribution("Oda", ARTIST))),
      seriesVolume = null,
      collection = "Shonen",
      publisher = "Glenat",
      publicationYear = 2000,
      language = Language("ja"),
      pageCount = 200,
      summary = "Luffy.",
      coverName = ONE_PIECE_COVER,
    )
    editions.insert(held)

    // When
    val edition = holdEdition(onePieceTomeOne())

    // Then
    edition shouldBe Edition(
      id = held.id,
      isbn = isbnOf(ONE_PIECE),
      kind = MANGA,
      title = "Romance dawn",
      subtitle = "À l'aube d'une grande aventure",
      contributions = Contributions.of(listOf(Contribution("Eiichiro Oda", WRITER))),
      seriesVolume = SeriesVolume(seriesRepository.stored.single().id, 1),
      collection = "Shonen manga",
      publisher = "Glénat",
      publicationYear = 2013,
      language = Language("fr"),
      pageCount = 208,
      summary = "Luffy prend la mer pour devenir le roi des pirates.",
      coverName = ONE_PIECE_COVER,
    )
    editions.stored shouldBe listOf(edition)
  }

  @Test
  fun `the edition Libris gains awaits its cover from the chosen source`() {
    // When
    holdEdition(onePieceTomeOne().copy(coverSource = INVENTAIRE))

    // Then
    awaitedCovers.stored shouldBe listOf(AwaitedCover(isbnOf(ONE_PIECE), INVENTAIRE))
  }

  @Test
  fun `an edition gained with no chosen source awaits its cover all the same`() {
    // When
    holdEdition(onePieceTomeOne().copy(coverSource = null))

    // Then
    awaitedCovers.stored shouldBe listOf(AwaitedCover(isbnOf(ONE_PIECE), null))
  }

  @Test
  fun `an edition without an ISBN is new to Libris every time`() {
    // Given
    val withoutIsbn = onePieceTomeOne().copy(isbn = null)
    val first = holdEdition(withoutIsbn)

    // When
    val second = holdEdition(withoutIsbn)

    // Then
    second.id shouldNotBe first.id
    editions.stored shouldBe listOf(first, second)
    editions.stored.map { it.isbn } shouldBe listOf(null, null)
  }

  @Test
  fun `an ISBN Libris holds awaits no second cover`() {
    // Given
    holdEdition(onePieceTomeOne().copy(coverSource = INVENTAIRE))

    // When
    holdEdition(onePieceTomeOne().copy(coverSource = OPEN_LIBRARY))

    // Then
    awaitedCovers.stored shouldBe listOf(AwaitedCover(isbnOf(ONE_PIECE), INVENTAIRE))
  }

  @Test
  fun `the series, the edition and its awaited cover land in one transaction`() {
    // Given
    val transactions = TransactionsObserving {
      Triple(seriesRepository.stored.size, editions.stored.size, awaitedCovers.stored.size)
    }
    val holdEdition = HoldEdition(editions, seriesRepository, awaitedCovers, coverWorker, transactions, editEdition)

    // When
    holdEdition(onePieceTomeOne())

    // Then
    transactions.recorded shouldBe listOf(Transaction(before = Triple(0, 0, 0), after = Triple(1, 1, 1)))
  }

  @Test
  fun `the edition Libris gains wakes the worker`() {
    // When
    holdEdition(onePieceTomeOne())

    // Then
    coverWorker.wakings.size shouldBe 1
  }

  @Test
  fun `an ISBN Libris holds wakes no worker`() {
    // Given
    holdEdition(onePieceTomeOne())

    // When
    holdEdition(onePieceTomeOne())

    // Then
    coverWorker.wakings.size shouldBe 1
  }

  @Test
  fun `the edition without an ISBN wakes no worker`() {
    // When
    holdEdition(onePieceTomeOne().copy(isbn = null))

    // Then
    coverWorker.wakings.shouldBeEmpty()
  }

  private fun onePieceTomeOne(series: SeriesEntry = SeriesEntry("One piece", 1)): NewEdition =
    NewEdition(
      isbn = isbnOf(ONE_PIECE),
      details = EditionDetails(
        kind = MANGA,
        title = "Romance dawn",
        subtitle = "À l'aube d'une grande aventure",
        contributions = Contributions.of(listOf(Contribution("Eiichiro Oda", WRITER))),
        series = series,
        collection = "Shonen manga",
        publisher = "Glénat",
        publicationYear = 2013,
        language = Language("fr"),
        pageCount = 208,
        summary = "Luffy prend la mer pour devenir le roi des pirates.",
      ),
      coverSource = null,
    )
}

private const val ONE_PIECE = "9782723488525"
private val ONE_PIECE_COVER = CoverName("9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08")
