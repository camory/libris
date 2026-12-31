package fr.amory.libris.library.application.wish

import fr.amory.libris.bibliography.application.edition.EditEdition
import fr.amory.libris.bibliography.application.edition.EditionDetails
import fr.amory.libris.bibliography.application.edition.HoldEdition
import fr.amory.libris.bibliography.application.edition.NewEdition
import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind.MANGA
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.fixture.AwaitedCoversInMemory
import fr.amory.libris.bibliography.fixture.CoverWorkerObserving
import fr.amory.libris.bibliography.fixture.EditionsInMemory
import fr.amory.libris.bibliography.fixture.SeriesInMemory
import fr.amory.libris.bibliography.fixture.isbnOf
import fr.amory.libris.fixture.MutableClock
import fr.amory.libris.fixture.Transaction
import fr.amory.libris.fixture.TransactionsObserving
import fr.amory.libris.library.application.ReadersView
import fr.amory.libris.library.application.ReadersViewOf
import fr.amory.libris.library.application.catalogue.ReaderReading
import fr.amory.libris.library.application.tag.Tag
import fr.amory.libris.library.domain.reading.Rating
import fr.amory.libris.library.domain.reading.Reading
import fr.amory.libris.library.domain.reading.ReadingId
import fr.amory.libris.library.domain.reading.ReadingState.FINISHED
import fr.amory.libris.library.domain.reading.ReadingState.READING
import fr.amory.libris.library.domain.tag.ReaderTags
import fr.amory.libris.library.domain.tag.ReaderTagsId
import fr.amory.libris.library.domain.tag.TagName
import fr.amory.libris.library.domain.tag.TagNames
import fr.amory.libris.library.domain.wish.Wish
import fr.amory.libris.library.fixture.BookshelvesInMemory
import fr.amory.libris.library.fixture.CopiesInMemory
import fr.amory.libris.library.fixture.ReaderTagsInMemory
import fr.amory.libris.library.fixture.ReadersInMemory
import fr.amory.libris.library.fixture.ReadingsInMemory
import fr.amory.libris.library.fixture.WishesInMemory
import fr.amory.libris.library.fixture.bookshelfOwnedBy
import fr.amory.libris.library.fixture.copyOn
import fr.amory.libris.library.fixture.readerNamed
import io.kotest.matchers.collections.shouldBeEmpty
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import org.springframework.transaction.support.TransactionOperations.withoutTransaction
import java.time.Instant

class WishNewEditionTest {
  private val editions = EditionsInMemory()
  private val seriesRepository = SeriesInMemory()
  private val awaitedCovers = AwaitedCoversInMemory()
  private val copies = CopiesInMemory()
  private val bookshelves = BookshelvesInMemory()
  private val readings = ReadingsInMemory()
  private val readers = ReadersInMemory()
  private val readerTagsRepository = ReaderTagsInMemory()
  private val wishes = WishesInMemory()
  private val clock = MutableClock()
  private val holdEdition =
    HoldEdition(
      editions,
      seriesRepository,
      awaitedCovers,
      CoverWorkerObserving {},
      withoutTransaction(),
      EditEdition(editions, seriesRepository, withoutTransaction()),
    )
  private val wishEdition = WishEdition(editions, wishes, clock)
  private val wishNewEdition =
    WishNewEdition(
      holdEdition,
      wishEdition,
      copies,
      bookshelves,
      ReadersViewOf(readings, readers, readerTagsRepository, wishes, bookshelves),
      withoutTransaction(),
    )

  @Test
  fun `an edition Libris lacks is held with no copy and wished by the reader, now`() {
    // When
    val wished = wishNewEdition(LEA.id, ROMANCE_DAWN)

    // Then
    val edition = editions.stored.single()
    edition.isbn shouldBe ROMANCE_DAWN.isbn
    copies.stored.shouldBeEmpty()
    val wish = wishes.stored.single()
    wish shouldBe Wish(wish.id, LEA.id, edition.id, clock.instant())
    wished shouldBe WishedEdition(edition.id, ReadersView(null, emptyList(), emptyList(), wish, emptyList()))
  }

  @Test
  fun `an edition the reader has a copy of comes with their reading, the readings, the tags and their wish`() {
    // Given
    val leasBookshelf = bookshelfOwnedBy(LEA).also { bookshelves.insert(it) }
    val edition = holdEdition(ROMANCE_DAWN)
    copies.insert(copyOn(leasBookshelf, edition.id))
    val leasReading = leasReadingBesideSamsReadingAndTag(edition.id)

    // When
    val wished = wishNewEdition(LEA.id, ROMANCE_DAWN)

    // Then
    wished shouldBe WishedEdition(
      edition.id,
      ReadersView(
        leasReading,
        listOf(ReaderReading(SAM.id, "Sam", FINISHED, null)),
        listOf(Tag(PIRATES_TAG, mine = false)),
        wishes.stored.single(),
        emptyList(),
      ),
    )
  }

  @Test
  fun `an edition whose one copy is on another reader's bookshelf comes with the reader's wish alone`() {
    // Given
    val samsBookshelf = bookshelfOwnedBy(SAM).also { bookshelves.insert(it) }
    val edition = holdEdition(ROMANCE_DAWN)
    copies.insert(copyOn(samsBookshelf, edition.id))
    leasReadingBesideSamsReadingAndTag(edition.id)

    // When
    val wished = wishNewEdition(LEA.id, ROMANCE_DAWN)

    // Then
    wished shouldBe WishedEdition(
      edition.id,
      ReadersView(null, emptyList(), emptyList(), wishes.stored.single(), emptyList()),
    )
  }

  @Test
  fun `the edition, its awaited cover and the wish land in one transaction`() {
    // Given
    val transactions = TransactionsObserving {
      Triple(editions.stored.size, awaitedCovers.stored.size, wishes.stored.size)
    }
    val wishNewEdition =
      WishNewEdition(
        holdEdition,
        wishEdition,
        copies,
        bookshelves,
        ReadersViewOf(readings, readers, readerTagsRepository, wishes, bookshelves),
        transactions,
      )

    // When
    wishNewEdition(LEA.id, ROMANCE_DAWN)

    // Then
    transactions.recorded shouldBe listOf(Transaction(before = Triple(0, 0, 0), after = Triple(1, 1, 1)))
  }

  private fun leasReadingBesideSamsReadingAndTag(editionId: EditionId): Reading {
    readers.insert(SAM)
    readings.insert(Reading(ReadingId.new(), SAM.id, editionId, FINISHED, null, SET_AT, SET_AT))
    val names = TagNames.of(listOf(PIRATES_TAG)).shouldNotBeNull()
    readerTagsRepository.insert(ReaderTags(ReaderTagsId.new(), SAM.id, editionId, names, SET_AT))
    return Reading(ReadingId.new(), LEA.id, editionId, READING, Rating(4), SET_AT, SET_AT).also { readings.insert(it) }
  }
}

private val LEA = readerNamed("lea", "Léa")

private val ROMANCE_DAWN = NewEdition(
  isbn = isbnOf("9782723488525"),
  details = EditionDetails(
    kind = MANGA,
    title = "Romance dawn",
    subtitle = null,
    contributions = Contributions.of(emptyList()),
    series = null,
    collection = null,
    publisher = null,
    publicationYear = null,
    language = null,
    pageCount = null,
    summary = null,
  ),
  coverSource = null,
)

private val SAM = readerNamed("sam", "Sam")

private val SET_AT = Instant.parse("2026-12-28T18:04:11Z")

private val PIRATES_TAG = TagName("pirates")
