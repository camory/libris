package fr.amory.libris.library.application

import fr.amory.libris.bibliography.application.edition.EditEdition
import fr.amory.libris.bibliography.application.edition.EditionDetails
import fr.amory.libris.bibliography.application.edition.HoldEdition
import fr.amory.libris.bibliography.application.edition.NewEdition
import fr.amory.libris.bibliography.domain.Contribution
import fr.amory.libris.bibliography.domain.ContributionRole.WRITER
import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind.MANGA
import fr.amory.libris.bibliography.domain.Language
import fr.amory.libris.bibliography.domain.SeriesEntry
import fr.amory.libris.bibliography.fixture.AwaitedCoversInMemory
import fr.amory.libris.bibliography.fixture.CoverWorkerObserving
import fr.amory.libris.bibliography.fixture.EditionsInMemory
import fr.amory.libris.bibliography.fixture.SeriesInMemory
import fr.amory.libris.bibliography.fixture.isbnOf
import fr.amory.libris.fixture.MutableClock
import fr.amory.libris.fixture.Transaction
import fr.amory.libris.fixture.TransactionsObserving
import fr.amory.libris.library.application.AddCopyResult.Added
import fr.amory.libris.library.application.AddCopyResult.NoSuchBookshelf
import fr.amory.libris.library.application.AddCopyResult.NotAnOwner
import fr.amory.libris.library.application.catalogue.ReaderReading
import fr.amory.libris.library.application.tag.Tag
import fr.amory.libris.library.application.wish.ReaderWish
import fr.amory.libris.library.application.wish.TakeBackWish
import fr.amory.libris.library.domain.bookshelf.Membership
import fr.amory.libris.library.domain.bookshelf.MembershipRole.OWNER
import fr.amory.libris.library.domain.bookshelf.MembershipRole.VIEWER
import fr.amory.libris.library.domain.copy.Copy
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
import fr.amory.libris.library.domain.wish.WishId
import fr.amory.libris.library.fixture.BookshelvesInMemory
import fr.amory.libris.library.fixture.CopiesInMemory
import fr.amory.libris.library.fixture.ReaderTagsInMemory
import fr.amory.libris.library.fixture.ReadersInMemory
import fr.amory.libris.library.fixture.ReadingsInMemory
import fr.amory.libris.library.fixture.WishesInMemory
import fr.amory.libris.library.fixture.bookshelfOwnedBy
import fr.amory.libris.library.fixture.readerNamed
import io.kotest.matchers.collections.shouldBeEmpty
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import io.kotest.matchers.shouldNotBe
import io.kotest.matchers.types.shouldBeInstanceOf
import org.junit.jupiter.api.Test
import org.springframework.transaction.support.TransactionOperations.withoutTransaction

class AddCopyToBookshelfTest {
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
  private val editEdition = EditEdition(editions, seriesRepository, withoutTransaction())
  private val holdEdition =
    HoldEdition(editions, seriesRepository, awaitedCovers, CoverWorkerObserving {}, withoutTransaction(), editEdition)
  private val takeBackWish = TakeBackWish(wishes)
  private val addCopyToBookshelf =
    AddCopyToBookshelf(
      holdEdition,
      copies,
      bookshelves,
      takeBackWish,
      ReadersViewOf(readings, readers, readerTagsRepository, wishes, bookshelves),
      withoutTransaction(),
      clock,
    )

  @Test
  fun `Libris lacking the ISBN gains the edition and the copy, added by the reader, now`() {
    // Given
    val lea = readerNamed("lea", "Léa")
    val bookshelf = bookshelfOwnedBy(lea)
    bookshelves.insert(bookshelf)

    // When
    val result = addCopyToBookshelf(lea.id, bookshelf.id, onePieceTomeOne())

    // Then
    val edition = editions.stored.single()
    val copy = copies.stored.single()
    copy shouldBe Copy(copy.id, edition.id, bookshelf.id, lea.id, clock.instant())
    result shouldBe Added(
      CopyOnBookshelf(copy.id, ReaderBookshelf(bookshelf.id, "Bibliothèque de Léa", OWNER)),
      edition.id,
      ReadersView(null, emptyList(), emptyList(), null, emptyList()),
    )
  }

  @Test
  fun `a copy an owner adds to a bookshelf another reader created is added by that owner`() {
    // Given
    val lea = readerNamed("lea", "Léa")
    val juliette = readerNamed("juliette", "Juliette")
    val bookshelf = bookshelfOwnedBy(lea).withMember(Membership(juliette.id, OWNER))
    bookshelves.insert(bookshelf)

    // When
    addCopyToBookshelf(juliette.id, bookshelf.id, onePieceTomeOne())

    // Then
    copies.stored.single().addedBy shouldBe juliette.id
  }

  @Test
  fun `the same reader adding it again puts a second copy beside the first`() {
    // Given
    val lea = readerNamed("lea", "Léa")
    val bookshelf = bookshelfOwnedBy(lea)
    bookshelves.insert(bookshelf)
    addCopyToBookshelf(lea.id, bookshelf.id, onePieceTomeOne())

    // When
    addCopyToBookshelf(lea.id, bookshelf.id, onePieceTomeOne())

    // Then
    val edition = editions.stored.single()
    val (first, second) = copies.stored
    first shouldBe Copy(first.id, edition.id, bookshelf.id, lea.id, clock.instant())
    second shouldBe Copy(second.id, edition.id, bookshelf.id, lea.id, clock.instant())
    second.id shouldNotBe first.id
  }

  @Test
  fun `the reader's view of an edition Libris holds comes with the add`() {
    // Given
    val lea = readerNamed("lea", "Léa")
    val bookshelf = bookshelfOwnedBy(lea)
    bookshelves.insert(bookshelf)
    addCopyToBookshelf(lea.id, bookshelf.id, onePieceTomeOne())
    val onePiece = editions.stored.single().id
    val tom = readerNamed("tom", "Tom").also { readers.insert(it) }
    val now = clock.instant()
    val leasReading = Reading(ReadingId.new(), lea.id, onePiece, READING, Rating(4), now, now)
    readings.insert(leasReading)
    readings.insert(Reading(ReadingId.new(), tom.id, onePiece, FINISHED, null, now, now))
    val names = TagNames.of(listOf(PIRATES_TAG)).shouldNotBeNull()
    readerTagsRepository.insert(ReaderTags(ReaderTagsId.new(), tom.id, onePiece, names, now))

    // When
    val result = addCopyToBookshelf(lea.id, bookshelf.id, onePieceTomeOne())

    // Then
    result.shouldBeInstanceOf<Added>().readersView shouldBe ReadersView(
      leasReading,
      listOf(ReaderReading(tom.id, "Tom", FINISHED, null)),
      listOf(Tag(PIRATES_TAG, mine = false)),
      null,
      emptyList(),
    )
  }

  @Test
  fun `the reader's wish for the edition ends with the add, another reader's stays`() {
    // Given
    val lea = readerNamed("lea", "Léa")
    val tom = readerNamed("tom", "Tom").also { readers.insert(it) }
    val bookshelf = bookshelfOwnedBy(lea).withMember(Membership(tom.id, VIEWER))
    bookshelves.insert(bookshelf)
    val onePiece = holdEdition(onePieceTomeOne()).id
    wishes.findOrInsert(Wish(WishId.new(), lea.id, onePiece, clock.instant()))
    val toms = wishes.findOrInsert(Wish(WishId.new(), tom.id, onePiece, clock.instant()))

    // When
    val result = addCopyToBookshelf(lea.id, bookshelf.id, onePieceTomeOne())

    // Then
    wishes.stored shouldBe listOf(toms)
    result.shouldBeInstanceOf<Added>().readersView shouldBe ReadersView(
      null,
      emptyList(),
      emptyList(),
      null,
      listOf(ReaderWish(tom.id, "Tom", toms.wishedAt)),
    )
  }

  @Test
  fun `a bookshelf id no bookshelf carries is refused`() {
    // Given
    val lea = readerNamed("lea", "Léa")
    val unknown = bookshelfOwnedBy(lea)

    // When
    val result = addCopyToBookshelf(lea.id, unknown.id, onePieceTomeOne())

    // Then
    result shouldBe NoSuchBookshelf
    editions.stored.shouldBeEmpty()
    copies.stored.shouldBeEmpty()
  }

  @Test
  fun `a bookshelf the reader is not a member of is refused`() {
    // Given
    val lea = readerNamed("lea", "Léa")
    val leasBookshelf = bookshelfOwnedBy(lea)
    bookshelves.insert(leasBookshelf)
    val juliette = readerNamed("juliette", "Juliette")

    // When
    val result = addCopyToBookshelf(juliette.id, leasBookshelf.id, onePieceTomeOne())

    // Then
    result shouldBe NoSuchBookshelf
    editions.stored.shouldBeEmpty()
    copies.stored.shouldBeEmpty()
  }

  @Test
  fun `a viewer of the bookshelf cannot add to it`() {
    // Given
    val lea = readerNamed("lea", "Léa")
    val juliette = readerNamed("juliette", "Juliette")
    val leasBookshelf = bookshelfOwnedBy(lea).let {
      it.copy(memberships = it.memberships + Membership(juliette.id, VIEWER))
    }
    bookshelves.insert(leasBookshelf)

    // When
    val result = addCopyToBookshelf(juliette.id, leasBookshelf.id, onePieceTomeOne())

    // Then
    result shouldBe NotAnOwner
    editions.stored.shouldBeEmpty()
    copies.stored.shouldBeEmpty()
  }

  @Test
  fun `the edition, its awaited cover and the copy land in one transaction`() {
    // Given
    val lea = readerNamed("lea", "Léa")
    val bookshelf = bookshelfOwnedBy(lea)
    bookshelves.insert(bookshelf)
    val transactions = TransactionsObserving {
      Triple(editions.stored.size, awaitedCovers.stored.size, copies.stored.size)
    }
    val addCopyToBookshelf =
      AddCopyToBookshelf(
        holdEdition,
        copies,
        bookshelves,
        takeBackWish,
        ReadersViewOf(readings, readers, readerTagsRepository, wishes, bookshelves),
        transactions,
        clock,
      )

    // When
    addCopyToBookshelf(lea.id, bookshelf.id, onePieceTomeOne())

    // Then
    transactions.recorded shouldBe listOf(Transaction(before = Triple(0, 0, 0), after = Triple(1, 1, 1)))
  }

  @Test
  fun `the copy lands and the reader's wish ends in one transaction`() {
    // Given
    val lea = readerNamed("lea", "Léa")
    val bookshelf = bookshelfOwnedBy(lea)
    bookshelves.insert(bookshelf)
    val onePiece = holdEdition(onePieceTomeOne()).id
    wishes.findOrInsert(Wish(WishId.new(), lea.id, onePiece, clock.instant()))
    val transactions = TransactionsObserving { copies.stored.size to wishes.stored.size }
    val addCopyToBookshelf =
      AddCopyToBookshelf(
        holdEdition,
        copies,
        bookshelves,
        takeBackWish,
        ReadersViewOf(readings, readers, readerTagsRepository, wishes, bookshelves),
        transactions,
        clock,
      )

    // When
    addCopyToBookshelf(lea.id, bookshelf.id, onePieceTomeOne())

    // Then
    transactions.recorded shouldBe listOf(Transaction(before = 0 to 1, after = 1 to 0))
  }

  private fun onePieceTomeOne(): NewEdition =
    NewEdition(
      isbn = isbnOf(ONE_PIECE),
      details = EditionDetails(
        kind = MANGA,
        title = "Romance dawn",
        subtitle = "À l'aube d'une grande aventure",
        contributions = Contributions.of(listOf(Contribution("Eiichiro Oda", WRITER))),
        series = SeriesEntry("One piece", 1),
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

private val PIRATES_TAG = TagName("pirates")
