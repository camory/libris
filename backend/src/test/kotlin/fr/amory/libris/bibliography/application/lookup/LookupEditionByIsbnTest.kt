package fr.amory.libris.bibliography.application.lookup

import fr.amory.libris.bibliography.application.lookup.EditionLookupResult.Found
import fr.amory.libris.bibliography.application.lookup.EditionLookupResult.Held
import fr.amory.libris.bibliography.application.lookup.EditionLookupResult.SourcesUnavailable
import fr.amory.libris.bibliography.application.lookup.EditionLookupResult.UnknownIsbn
import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind.MANGA
import fr.amory.libris.bibliography.domain.SeriesEntry
import fr.amory.libris.bibliography.domain.cover.CoverName
import fr.amory.libris.bibliography.domain.cover.CoverSource
import fr.amory.libris.bibliography.domain.cover.CoverSource.INVENTAIRE
import fr.amory.libris.bibliography.domain.edition.Edition
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.domain.lookup.CoverCandidate
import fr.amory.libris.bibliography.domain.lookup.CoverCandidates
import fr.amory.libris.bibliography.domain.lookup.EditionPreview
import fr.amory.libris.bibliography.domain.lookup.EditionSource
import fr.amory.libris.bibliography.domain.lookup.EditionSourceAnswer.Failed
import fr.amory.libris.bibliography.domain.lookup.EditionSourceAnswer.Known
import fr.amory.libris.bibliography.domain.lookup.EditionSourceAnswer.NothingKnown
import fr.amory.libris.bibliography.domain.series.Series
import fr.amory.libris.bibliography.domain.series.SeriesId
import fr.amory.libris.bibliography.domain.series.SeriesVolume
import fr.amory.libris.bibliography.fixture.A_PREVIEW
import fr.amory.libris.bibliography.fixture.CoverLookupAnswering
import fr.amory.libris.bibliography.fixture.CoverLookupAnsweringAtRendezvous
import fr.amory.libris.bibliography.fixture.EditionsInMemory
import fr.amory.libris.bibliography.fixture.LookupAnswering
import fr.amory.libris.bibliography.fixture.LookupAnsweringAtRendezvous
import fr.amory.libris.bibliography.fixture.SeriesInMemory
import fr.amory.libris.bibliography.fixture.isbnOf
import io.kotest.matchers.shouldBe
import io.kotest.matchers.types.shouldBeInstanceOf
import org.junit.jupiter.api.Test
import java.util.concurrent.CyclicBarrier

class LookupEditionByIsbnTest {
  @Test
  fun `an ISBN Libris holds is answered as Libris holds it, without asking the sources`() {
    // Given
    val source = LookupAnswering(Known(A_PREVIEW.copy(title = "Un titre venu d'une source"), null))
    val coverLookup = CoverLookupAnswering(CoverCandidate(INVENTAIRE, "https://inventaire/c"))
    val lookupEditionByIsbn = LookupEditionByIsbn(
      EditionsInMemory().also { it.insert(ROMANCE_DAWN) },
      SeriesInMemory(),
      listOf(source),
      coverLookup,
    )

    // When
    val result = lookupEditionByIsbn(isbnOf("9782723488525"))

    // Then
    result shouldBe Held(HeldPreview(ROMANCE_DAWN.id, checkNotNull(EditionPreview.of(ROMANCE_DAWN, null)), null))
    source.asked shouldBe emptyList()
    coverLookup.asked shouldBe emptyList()
  }

  @Test
  fun `an ISBN Libris holds is answered with the name of its stored cover`() {
    // Given
    val source = LookupAnswering(Known(A_PREVIEW, null))
    val coverLookup = CoverLookupAnswering(CoverCandidate(INVENTAIRE, "https://inventaire/c"))
    val romanceDawn = ROMANCE_DAWN.copy(coverName = ROMANCE_DAWN_COVER)
    val lookupEditionByIsbn = LookupEditionByIsbn(
      EditionsInMemory().also { it.insert(romanceDawn) },
      SeriesInMemory(),
      listOf(source),
      coverLookup,
    )

    // When
    val result = lookupEditionByIsbn(isbnOf("9782723488525"))

    // Then
    result shouldBe Held(
      HeldPreview(ROMANCE_DAWN.id, checkNotNull(EditionPreview.of(romanceDawn, null)), ROMANCE_DAWN_COVER),
    )
    source.asked shouldBe emptyList()
    coverLookup.asked shouldBe emptyList()
  }

  @Test
  fun `an ISBN Libris holds is answered with the name of its series`() {
    // Given
    val seriesRepository = SeriesInMemory()
    val onePiece = seriesRepository.findOrInsert(Series(SeriesId.new(), "One piece", MANGA))
    val lookupEditionByIsbn = LookupEditionByIsbn(
      EditionsInMemory().also { it.insert(ROMANCE_DAWN.copy(seriesVolume = SeriesVolume(onePiece.id, 1))) },
      seriesRepository,
      listOf(LookupAnswering(Known(A_PREVIEW, null))),
      NO_COVER_LOOKUP,
    )

    // When
    val result = lookupEditionByIsbn(isbnOf("9782723488525"))

    // Then
    result.shouldBeInstanceOf<Held>().heldPreview.preview.series shouldBe SeriesEntry("One piece", 1)
  }

  @Test
  fun `the BnF takes precedence over Open Library, whatever the order they were given`() {
    // Given
    val lookupEditionByIsbn = LookupEditionByIsbn(
      EditionsInMemory(),
      SeriesInMemory(),
      listOf(
        LookupAnswering(
          Known(A_PREVIEW.copy(title = "Tome 01", pageCount = 207), null),
          EditionSource.OPEN_LIBRARY,
        ),
        LookupAnswering(Known(A_PREVIEW.copy(title = "Romance dawn"), null), EditionSource.BNF),
      ),
      NO_COVER_LOOKUP,
    )

    // When
    val result = lookupEditionByIsbn(isbnOf("9782723488525"))

    // Then
    result shouldBe Found(A_PREVIEW.copy(title = "Romance dawn", pageCount = 207), NO_COVER)
  }

  @Test
  fun `a source that failed takes no part in the answer`() {
    // Given
    val lookupEditionByIsbn = LookupEditionByIsbn(
      EditionsInMemory(),
      SeriesInMemory(),
      listOf(
        LookupAnswering(Failed),
        LookupAnswering(Known(A_PREVIEW.copy(title = "Romance dawn"), null)),
      ),
      NO_COVER_LOOKUP,
    )

    // When
    val result = lookupEditionByIsbn(isbnOf("9782723488525"))

    // Then
    result shouldBe Found(A_PREVIEW.copy(title = "Romance dawn"), NO_COVER)
  }

  @Test
  fun `no source knowing the ISBN answers that it is unknown`() {
    // Given
    val lookupEditionByIsbn = LookupEditionByIsbn(
      EditionsInMemory(),
      SeriesInMemory(),
      listOf(LookupAnswering(NothingKnown), LookupAnswering(NothingKnown)),
      NO_COVER_LOOKUP,
    )

    // When
    val result = lookupEditionByIsbn(isbnOf("9782000000013"))

    // Then
    result shouldBe UnknownIsbn
  }

  @Test
  fun `every source having failed answers that no source replied`() {
    // Given
    val lookupEditionByIsbn = LookupEditionByIsbn(
      EditionsInMemory(),
      SeriesInMemory(),
      listOf(LookupAnswering(Failed), LookupAnswering(Failed)),
      NO_COVER_LOOKUP,
    )

    // When
    val result = lookupEditionByIsbn(isbnOf("9782723488525"))

    // Then
    result shouldBe SourcesUnavailable
  }

  @Test
  fun `one source failing while the other knows nothing answers that the ISBN is unknown`() {
    // Given
    val lookupEditionByIsbn = LookupEditionByIsbn(
      EditionsInMemory(),
      SeriesInMemory(),
      listOf(LookupAnswering(Failed), LookupAnswering(NothingKnown)),
      NO_COVER_LOOKUP,
    )

    // When
    val result = lookupEditionByIsbn(isbnOf("9782000000013"))

    // Then
    result shouldBe UnknownIsbn
  }

  @Test
  fun `every source is asked at once`() {
    // Given
    val rendezvous = CyclicBarrier(3)
    val lookupEditionByIsbn = LookupEditionByIsbn(
      EditionsInMemory(),
      SeriesInMemory(),
      listOf(
        LookupAnsweringAtRendezvous(rendezvous, Known(A_PREVIEW.copy(title = "Romance dawn"), null)),
        LookupAnsweringAtRendezvous(rendezvous, Known(A_PREVIEW.copy(pageCount = 207), null)),
      ),
      CoverLookupAnsweringAtRendezvous(rendezvous, CoverCandidate(INVENTAIRE, "https://inventaire/c")),
    )

    // When
    val result = lookupEditionByIsbn(isbnOf("9782723488525"))

    // Then
    result shouldBe Found(
      A_PREVIEW.copy(title = "Romance dawn", pageCount = 207),
      CoverCandidates.of(listOf(CoverCandidate(INVENTAIRE, "https://inventaire/c"))),
    )
  }

  @Test
  fun `the edition sources offer their covers in Libris's order, whatever the order they were given`() {
    // Given
    val lookupEditionByIsbn = LookupEditionByIsbn(
      EditionsInMemory(),
      SeriesInMemory(),
      listOf(
        LookupAnswering(Known(A_PREVIEW, CoverCandidate(CoverSource.BNF, "https://bnf/b")), EditionSource.BNF),
        LookupAnswering(
          Known(A_PREVIEW, CoverCandidate(CoverSource.OPEN_LIBRARY, "https://openlibrary/a")),
          EditionSource.OPEN_LIBRARY,
        ),
      ),
      NO_COVER_LOOKUP,
    )

    // When
    val result = lookupEditionByIsbn(isbnOf("9782723488525"))

    // Then
    result.shouldBeInstanceOf<Found>().covers.toList() shouldBe listOf(
      CoverCandidate(CoverSource.OPEN_LIBRARY, "https://openlibrary/a"),
      CoverCandidate(CoverSource.BNF, "https://bnf/b"),
    )
  }

  @Test
  fun `inventaire io's picture comes before the edition sources' covers`() {
    // Given
    val lookupEditionByIsbn = LookupEditionByIsbn(
      EditionsInMemory(),
      SeriesInMemory(),
      listOf(
        LookupAnswering(Known(A_PREVIEW, CoverCandidate(CoverSource.BNF, "https://bnf/b")), EditionSource.BNF),
        LookupAnswering(
          Known(A_PREVIEW, CoverCandidate(CoverSource.OPEN_LIBRARY, "https://openlibrary/a")),
          EditionSource.OPEN_LIBRARY,
        ),
      ),
      CoverLookupAnswering(CoverCandidate(INVENTAIRE, "https://inventaire/c")),
    )

    // When
    val result = lookupEditionByIsbn(isbnOf("9782723488525"))

    // Then
    result.shouldBeInstanceOf<Found>().covers.toList() shouldBe listOf(
      CoverCandidate(INVENTAIRE, "https://inventaire/c"),
      CoverCandidate(CoverSource.OPEN_LIBRARY, "https://openlibrary/a"),
      CoverCandidate(CoverSource.BNF, "https://bnf/b"),
    )
  }

  @Test
  fun `a source that knows the edition without a cover offers no candidate`() {
    // Given
    val lookupEditionByIsbn = LookupEditionByIsbn(
      EditionsInMemory(),
      SeriesInMemory(),
      listOf(
        LookupAnswering(Known(A_PREVIEW, null), EditionSource.BNF),
        LookupAnswering(
          Known(A_PREVIEW, CoverCandidate(CoverSource.OPEN_LIBRARY, "https://openlibrary/a")),
          EditionSource.OPEN_LIBRARY,
        ),
      ),
      NO_COVER_LOOKUP,
    )

    // When
    val result = lookupEditionByIsbn(isbnOf("9782723488525"))

    // Then
    result.shouldBeInstanceOf<Found>().covers.toList() shouldBe listOf(
      CoverCandidate(CoverSource.OPEN_LIBRARY, "https://openlibrary/a"),
    )
  }

  @Test
  fun `a picture alone, without an edition source that knows the ISBN, is an unknown ISBN`() {
    // Given
    val lookupEditionByIsbn = LookupEditionByIsbn(
      EditionsInMemory(),
      SeriesInMemory(),
      listOf(LookupAnswering(NothingKnown), LookupAnswering(NothingKnown)),
      CoverLookupAnswering(CoverCandidate(INVENTAIRE, "https://inventaire/c")),
    )

    // When
    val result = lookupEditionByIsbn(isbnOf("9782723488525"))

    // Then
    result shouldBe UnknownIsbn
  }

  private companion object {
    val NO_COVER_LOOKUP get() = CoverLookupAnswering(null)
  }
}

private val ROMANCE_DAWN = Edition(
  id = EditionId.new(),
  isbn = isbnOf("9782723488525"),
  kind = MANGA,
  title = "Romance dawn",
  subtitle = "Tome 01",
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

private val ROMANCE_DAWN_COVER = CoverName("9c56cc51b374c3ba189210d5b6d4bf57790d351c96c47c02190ecf1e430635ab")

private val NO_COVER = CoverCandidates.of(emptyList())
