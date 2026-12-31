package fr.amory.libris.library.application

import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind.BD
import fr.amory.libris.bibliography.domain.edition.Edition
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.fixture.EditionsInMemory
import fr.amory.libris.fixture.MutableClock
import fr.amory.libris.fixture.Transaction
import fr.amory.libris.fixture.TransactionsObserving
import fr.amory.libris.library.application.AddCopyResult.Added
import fr.amory.libris.library.application.AddCopyResult.NoSuchBookshelf
import fr.amory.libris.library.application.AddCopyResult.NoSuchEdition
import fr.amory.libris.library.application.AddCopyResult.NotAnOwner
import fr.amory.libris.library.application.wish.TakeBackWish
import fr.amory.libris.library.domain.bookshelf.Membership
import fr.amory.libris.library.domain.bookshelf.MembershipRole.OWNER
import fr.amory.libris.library.domain.bookshelf.MembershipRole.VIEWER
import fr.amory.libris.library.domain.copy.Copy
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
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import org.springframework.transaction.support.TransactionOperations.withoutTransaction

class AddCopyOfHeldEditionTest {
  private val editions = EditionsInMemory()
  private val copies = CopiesInMemory()
  private val bookshelves = BookshelvesInMemory()
  private val readings = ReadingsInMemory()
  private val readers = ReadersInMemory()
  private val readerTagsRepository = ReaderTagsInMemory()
  private val wishes = WishesInMemory()
  private val clock = MutableClock()
  private val putCopyOnBookshelf =
    PutCopyOnBookshelf(
      copies,
      TakeBackWish(wishes),
      ReadersViewOf(readings, readers, readerTagsRepository, wishes, bookshelves),
      clock,
    )
  private val addCopyOfHeldEdition =
    AddCopyOfHeldEdition(editions, bookshelves, putCopyOnBookshelf, withoutTransaction())

  @Test
  fun `a held edition without ISBN gains a copy, added by the reader, now, and is held once`() {
    // Given
    val lea = readerNamed("lea", "Léa")
    val bookshelf = bookshelfOwnedBy(lea)
    bookshelves.insert(bookshelf)
    editions.insert(LE_CADEAU_DE_CESAR)

    // When
    val result = addCopyOfHeldEdition(lea.id, bookshelf.id, LE_CADEAU_DE_CESAR.id)

    // Then
    val copy = copies.stored.single()
    copy shouldBe Copy(copy.id, LE_CADEAU_DE_CESAR.id, bookshelf.id, lea.id, clock.instant())
    result shouldBe Added(
      CopyOnBookshelf(copy.id, ReaderBookshelf(bookshelf.id, "Bibliothèque de Léa", OWNER)),
      LE_CADEAU_DE_CESAR.id,
      ReadersView(null, emptyList(), emptyList(), null, emptyList()),
    )
    editions.stored shouldBe listOf(LE_CADEAU_DE_CESAR)
  }

  @Test
  fun `an edition Libris does not hold is refused`() {
    // Given
    val lea = readerNamed("lea", "Léa")
    val bookshelf = bookshelfOwnedBy(lea)
    bookshelves.insert(bookshelf)

    // When
    val result = addCopyOfHeldEdition(lea.id, bookshelf.id, LE_CADEAU_DE_CESAR.id)

    // Then
    result shouldBe NoSuchEdition
    copies.stored.shouldBeEmpty()
  }

  @Test
  fun `a bookshelf the reader is not a member of is refused`() {
    // Given
    val leasBookshelf = bookshelfOwnedBy(readerNamed("lea", "Léa"))
    bookshelves.insert(leasBookshelf)
    val juliette = readerNamed("juliette", "Juliette")
    editions.insert(LE_CADEAU_DE_CESAR)

    // When
    val result = addCopyOfHeldEdition(juliette.id, leasBookshelf.id, LE_CADEAU_DE_CESAR.id)

    // Then
    result shouldBe NoSuchBookshelf
    copies.stored.shouldBeEmpty()
  }

  @Test
  fun `a viewer of the bookshelf cannot add to it`() {
    // Given
    val juliette = readerNamed("juliette", "Juliette")
    val leasBookshelf = bookshelfOwnedBy(readerNamed("lea", "Léa")).withMember(Membership(juliette.id, VIEWER))
    bookshelves.insert(leasBookshelf)
    editions.insert(LE_CADEAU_DE_CESAR)

    // When
    val result = addCopyOfHeldEdition(juliette.id, leasBookshelf.id, LE_CADEAU_DE_CESAR.id)

    // Then
    result shouldBe NotAnOwner
    copies.stored.shouldBeEmpty()
  }

  @Test
  fun `the copy lands and the reader's wish ends in one transaction`() {
    // Given
    val lea = readerNamed("lea", "Léa")
    val bookshelf = bookshelfOwnedBy(lea)
    bookshelves.insert(bookshelf)
    editions.insert(LE_CADEAU_DE_CESAR)
    wishes.findOrInsert(Wish(WishId.new(), lea.id, LE_CADEAU_DE_CESAR.id, clock.instant()))
    val transactions = TransactionsObserving { copies.stored.size to wishes.stored.size }
    val addCopyOfHeldEdition = AddCopyOfHeldEdition(editions, bookshelves, putCopyOnBookshelf, transactions)

    // When
    addCopyOfHeldEdition(lea.id, bookshelf.id, LE_CADEAU_DE_CESAR.id)

    // Then
    transactions.recorded shouldBe listOf(Transaction(before = 0 to 1, after = 1 to 0))
  }
}

private val LE_CADEAU_DE_CESAR = Edition(
  id = EditionId.new(),
  isbn = null,
  kind = BD,
  title = "Le Cadeau de César",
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
