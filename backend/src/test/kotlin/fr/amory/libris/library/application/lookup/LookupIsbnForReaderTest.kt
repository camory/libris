package fr.amory.libris.library.application.lookup

import fr.amory.libris.bibliography.application.lookup.EditionLookupResult.Found
import fr.amory.libris.bibliography.application.lookup.EditionLookupResult.Held
import fr.amory.libris.bibliography.application.lookup.EditionLookupResult.SourcesUnavailable
import fr.amory.libris.bibliography.application.lookup.EditionLookupResult.UnknownIsbn
import fr.amory.libris.bibliography.application.lookup.LookupEditionByIsbn
import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind.MANGA
import fr.amory.libris.bibliography.domain.edition.Edition
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.domain.lookup.CoverCandidates
import fr.amory.libris.bibliography.domain.lookup.EditionLookup
import fr.amory.libris.bibliography.domain.lookup.EditionSourceAnswer.Failed
import fr.amory.libris.bibliography.domain.lookup.EditionSourceAnswer.Known
import fr.amory.libris.bibliography.domain.lookup.EditionSourceAnswer.NothingKnown
import fr.amory.libris.bibliography.fixture.A_PREVIEW
import fr.amory.libris.bibliography.fixture.CoverLookupAnswering
import fr.amory.libris.bibliography.fixture.EditionsInMemory
import fr.amory.libris.bibliography.fixture.LookupAnswering
import fr.amory.libris.bibliography.fixture.SeriesInMemory
import fr.amory.libris.bibliography.fixture.isbnOf
import fr.amory.libris.fixture.MutableClock
import fr.amory.libris.library.application.ReaderBookshelf
import fr.amory.libris.library.application.ReadersView
import fr.amory.libris.library.application.ReadersViewOf
import fr.amory.libris.library.application.catalogue.HouseholdReading
import fr.amory.libris.library.application.tag.HouseholdTag
import fr.amory.libris.library.domain.bookshelf.Bookshelf
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.bookshelf.BookshelfName
import fr.amory.libris.library.domain.bookshelf.Membership
import fr.amory.libris.library.domain.bookshelf.MembershipRole.OWNER
import fr.amory.libris.library.domain.bookshelf.MembershipRole.VIEWER
import fr.amory.libris.library.domain.copy.Copy
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.reading.Rating
import fr.amory.libris.library.domain.reading.Reading
import fr.amory.libris.library.domain.reading.ReadingId
import fr.amory.libris.library.domain.reading.ReadingState.FINISHED
import fr.amory.libris.library.domain.reading.ReadingState.READING
import fr.amory.libris.library.domain.tag.ReaderTags
import fr.amory.libris.library.domain.tag.ReaderTagsId
import fr.amory.libris.library.domain.tag.TagName
import fr.amory.libris.library.domain.tag.TagNames
import fr.amory.libris.library.fixture.BookshelvesInMemory
import fr.amory.libris.library.fixture.CopiesInMemory
import fr.amory.libris.library.fixture.ReaderTagsInMemory
import fr.amory.libris.library.fixture.ReadersInMemory
import fr.amory.libris.library.fixture.ReadingsInMemory
import fr.amory.libris.library.fixture.bookshelfOf
import fr.amory.libris.library.fixture.copyOn
import fr.amory.libris.library.fixture.readerNamed
import io.kotest.matchers.collections.shouldContainExactlyInAnyOrder
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import io.kotest.matchers.types.shouldBeInstanceOf
import org.junit.jupiter.api.Test

class LookupIsbnForReaderTest {
  private val lea = ReaderId.new()
  private val copies = CopiesInMemory()
  private val bookshelves = BookshelvesInMemory()
  private val readings = ReadingsInMemory()
  private val readers = ReadersInMemory()
  private val readerTagsRepository = ReaderTagsInMemory()
  private val now = MutableClock().instant()

  @Test
  fun `an ISBN the house lacks is answered by the sources, with no copy`() {
    // Given
    val lookupIsbnForReader = lookupAsking(LookupAnswering(Known(A_PREVIEW.copy(title = "Romance dawn"), null)))

    // When
    val result = lookupIsbnForReader(lea, isbnOf(ONE_PIECE))

    // Then
    result shouldBe IsbnLookup(
      Found(A_PREVIEW.copy(title = "Romance dawn"), CoverCandidates.of(emptyList())),
      emptyList(),
      ReadersView(null, emptyList(), emptyList()),
    )
  }

  @Test
  fun `an ISBN no source knows is answered unknown, with no copy`() {
    // Given
    val lookupIsbnForReader = lookupAsking(LookupAnswering(NothingKnown))

    // When
    val result = lookupIsbnForReader(lea, isbnOf(ONE_PIECE))

    // Then
    result shouldBe IsbnLookup(UnknownIsbn, emptyList(), ReadersView(null, emptyList(), emptyList()))
  }

  @Test
  fun `an ISBN whose sources are all down is answered sources unavailable, with no copy`() {
    // Given
    val lookupIsbnForReader = lookupAsking(LookupAnswering(Failed))

    // When
    val result = lookupIsbnForReader(lea, isbnOf(ONE_PIECE))

    // Then
    result shouldBe IsbnLookup(SourcesUnavailable, emptyList(), ReadersView(null, emptyList(), emptyList()))
  }

  @Test
  fun `the copies on the reader's bookshelves come with the edition, with the name of their bookshelf`() {
    // Given
    val leasBookshelf = bookshelfOf("Bibliothèque de Léa", Membership(lea, OWNER))
    val salon = bookshelfOf("Salon", Membership(ReaderId.new(), OWNER), Membership(lea, VIEWER))
    val inTheSalon = copyOf(ROMANCE_DAWN, salon)
    val onLeasBookshelf = copyOf(ROMANCE_DAWN, leasBookshelf)
    val lookupIsbnForReader = lookupAsking(house = EditionsInMemory().also { it.insert(ROMANCE_DAWN) })

    // When
    val result = lookupIsbnForReader(lea, isbnOf(ONE_PIECE))

    // Then
    result.copies shouldContainExactlyInAnyOrder listOf(
      CopyOnBookshelf(onLeasBookshelf.id, ReaderBookshelf(leasBookshelf.id, "Bibliothèque de Léa", OWNER)),
      CopyOnBookshelf(inTheSalon.id, ReaderBookshelf(salon.id, "Salon", VIEWER)),
    )
  }

  @Test
  fun `an edition whose copies sit on bookshelves the reader is not a member of is answered with no copy`() {
    // Given
    val juliette = ReaderId.new()
    val juliettesBookshelf = bookshelfOf("Bibliothèque de Juliette", Membership(juliette, OWNER))
    copyOf(ROMANCE_DAWN, juliettesBookshelf)
    val lookupIsbnForReader = lookupAsking(house = EditionsInMemory().also { it.insert(ROMANCE_DAWN) })

    // When
    val result = lookupIsbnForReader(lea, isbnOf(ONE_PIECE))

    // Then
    result.answer.shouldBeInstanceOf<Held>().id shouldBe ROMANCE_DAWN.id
    result.copies shouldBe emptyList()
  }

  @Test
  fun `the reader's reading of an edition on their bookshelf comes with it`() {
    // Given
    val leasBookshelf = bookshelfOf("Bibliothèque de Léa", Membership(lea, OWNER))
    copyOf(ROMANCE_DAWN, leasBookshelf)
    val reading = Reading(ReadingId.new(), lea, ROMANCE_DAWN.id, READING, Rating(4), now, now)
    readings.insert(reading)
    val lookupIsbnForReader = lookupAsking(house = EditionsInMemory().also { it.insert(ROMANCE_DAWN) })

    // When
    val result = lookupIsbnForReader(lea, isbnOf(ONE_PIECE))

    // Then
    result.readersView.reading shouldBe reading
  }

  @Test
  fun `another reader's reading of an edition on the reader's bookshelf comes as the household's`() {
    // Given
    val tom = readerNamed("tom", "Tom").also { readers.insert(it) }
    val leasBookshelf = bookshelfOf("Bibliothèque de Léa", Membership(lea, OWNER), Membership(tom.id, VIEWER))
    copyOf(ROMANCE_DAWN, leasBookshelf)
    readings.insert(Reading(ReadingId.new(), tom.id, ROMANCE_DAWN.id, FINISHED, null, now, now))
    val lookupIsbnForReader = lookupAsking(house = EditionsInMemory().also { it.insert(ROMANCE_DAWN) })

    // When
    val result = lookupIsbnForReader(lea, isbnOf(ONE_PIECE))

    // Then
    result.readersView.householdReadings shouldBe listOf(HouseholdReading(tom.id, "Tom", FINISHED, null))
  }

  @Test
  fun `another reader's tag on an edition on the reader's bookshelf comes, not theirs`() {
    // Given
    val tom = ReaderId.new()
    val leasBookshelf = bookshelfOf("Bibliothèque de Léa", Membership(lea, OWNER), Membership(tom, VIEWER))
    copyOf(ROMANCE_DAWN, leasBookshelf)
    val names = TagNames.of(listOf(PIRATES_TAG)).shouldNotBeNull()
    readerTagsRepository.insert(ReaderTags(ReaderTagsId.new(), tom, ROMANCE_DAWN.id, names, now))
    val lookupIsbnForReader = lookupAsking(house = EditionsInMemory().also { it.insert(ROMANCE_DAWN) })

    // When
    val result = lookupIsbnForReader(lea, isbnOf(ONE_PIECE))

    // Then
    result.readersView.tags shouldBe listOf(HouseholdTag(PIRATES_TAG, mine = false))
  }

  @Test
  fun `an edition whose copies sit only on bookshelves the reader is not a member of answers no reading and no tag`() {
    // Given
    val juliette = readerNamed("juliette", "Juliette").also { readers.insert(it) }
    val juliettesBookshelf = bookshelfOf("Bibliothèque de Juliette", Membership(juliette.id, OWNER))
    copyOf(ROMANCE_DAWN, juliettesBookshelf)
    readings.insert(Reading(ReadingId.new(), lea, ROMANCE_DAWN.id, FINISHED, null, now, now))
    readings.insert(Reading(ReadingId.new(), juliette.id, ROMANCE_DAWN.id, READING, null, now, now))
    val names = TagNames.of(listOf(PIRATES_TAG)).shouldNotBeNull()
    readerTagsRepository.insert(ReaderTags(ReaderTagsId.new(), juliette.id, ROMANCE_DAWN.id, names, now))
    val lookupIsbnForReader = lookupAsking(house = EditionsInMemory().also { it.insert(ROMANCE_DAWN) })

    // When
    val result = lookupIsbnForReader(lea, isbnOf(ONE_PIECE))

    // Then
    result.readersView.reading shouldBe null
    result.readersView.householdReadings shouldBe emptyList()
    result.readersView.tags shouldBe emptyList()
  }

  private fun bookshelfOf(name: String, vararg memberships: Membership): Bookshelf =
    bookshelfOf(BookshelfId.new(), BookshelfName(name), memberships.toList()).also { bookshelves.insert(it) }

  private fun copyOf(edition: Edition, bookshelf: Bookshelf): Copy =
    copyOn(bookshelf, edition.id).also { copies.insert(it) }

  private fun lookupAsking(
    vararg sources: EditionLookup,
    house: EditionsInMemory = EditionsInMemory()): LookupIsbnForReader =
    LookupIsbnForReader(
      LookupEditionByIsbn(house, SeriesInMemory(), sources.toList(), CoverLookupAnswering(null)),
      copies,
      bookshelves,
      ReadersViewOf(readings, readers, readerTagsRepository),
    )
}

private const val ONE_PIECE = "9782723488525"

private val ROMANCE_DAWN = Edition(
  id = EditionId.new(),
  isbn = isbnOf(ONE_PIECE),
  kind = MANGA,
  title = "Romance dawn",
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

private val PIRATES_TAG = TagName("pirates")
