package fr.amory.libris.library.application.tag

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.fixture.MutableClock
import fr.amory.libris.fixture.Transaction
import fr.amory.libris.fixture.TransactionsObserving
import fr.amory.libris.library.application.tag.SetTagsResult.Kept
import fr.amory.libris.library.application.tag.SetTagsResult.NoSuchEdition
import fr.amory.libris.library.domain.bookshelf.Bookshelf
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.bookshelf.BookshelfName
import fr.amory.libris.library.domain.bookshelf.Membership
import fr.amory.libris.library.domain.bookshelf.MembershipRole.OWNER
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.tag.ReaderTags
import fr.amory.libris.library.domain.tag.ReaderTagsId
import fr.amory.libris.library.domain.tag.TagName
import fr.amory.libris.library.domain.tag.TagNames
import fr.amory.libris.library.fixture.BookshelvesInMemory
import fr.amory.libris.library.fixture.CopiesInMemory
import fr.amory.libris.library.fixture.ReaderTagsInMemory
import fr.amory.libris.library.fixture.bookshelfOf
import fr.amory.libris.library.fixture.copyOn
import io.kotest.matchers.collections.shouldContainExactlyInAnyOrder
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import io.kotest.matchers.types.shouldBeInstanceOf
import org.junit.jupiter.api.Test
import java.time.Instant
import kotlin.time.Duration.Companion.days

class SetTagsTest {
  private val bookshelves = BookshelvesInMemory()
  private val copies = CopiesInMemory()
  private val readerTagsRepository = ReaderTagsInMemory()
  private val clock = MutableClock()
  private val transactions = TransactionsObserving { readerTagsRepository.stored }
  private val setTags = SetTags(bookshelves, copies, readerTagsRepository, clock, transactions)

  @Test
  fun `a first set stores the names as the reader's, created at the clock's instant, in one transaction`() {
    // Given
    val leasBookshelf = bookshelfOf(Membership(LEA, OWNER))
    copies.insert(copyOn(leasBookshelf, ROMANCE_DAWN))

    // When
    val result = setTags(LEA, ROMANCE_DAWN, TagNames.of(listOf(MANGA, A_PRETER)))

    // Then
    result.shouldBeInstanceOf<Kept>().tags shouldContainExactlyInAnyOrder listOf(
      HouseholdTag(MANGA, mine = true),
      HouseholdTag(A_PRETER, mine = true),
    )
    val stored = readerTagsRepository.stored.single()
    stored.readerId shouldBe LEA
    stored.editionId shouldBe ROMANCE_DAWN
    stored.names shouldBe TagNames.of(listOf(A_PRETER, MANGA))
    stored.createdAt shouldBe Instant.parse("2026-09-30T08:00:00Z")
    transactions.recorded shouldBe listOf(Transaction(before = emptyList<ReaderTags>(), after = listOf(stored)))
  }

  @Test
  fun `an edition only on a bookshelf the reader does not belong to stores nothing`() {
    // Given
    val samsBookshelf = bookshelfOf(Membership(SAM, OWNER))
    copies.insert(copyOn(samsBookshelf, ROMANCE_DAWN))

    // When
    val result = setTags(LEA, ROMANCE_DAWN, TagNames.of(listOf(MANGA)))

    // Then
    result shouldBe NoSuchEdition
    readerTagsRepository.stored shouldBe emptyList()
    transactions.recorded shouldBe emptyList()
  }

  @Test
  fun `a second set replaces the names, keeping the id and creation instant, in one transaction`() {
    // Given
    val leasBookshelf = bookshelfOf(Membership(LEA, OWNER))
    copies.insert(copyOn(leasBookshelf, ROMANCE_DAWN))
    setTags(LEA, ROMANCE_DAWN, TagNames.of(listOf(MANGA)))
    val first = readerTagsRepository.stored.single()
    clock.advance(2.days)

    // When
    val result = setTags(LEA, ROMANCE_DAWN, TagNames.of(listOf(A_PRETER)))

    // Then
    val replaced = first.copy(names = TagNames.of(listOf(A_PRETER)).shouldNotBeNull())
    result shouldBe Kept(listOf(HouseholdTag(A_PRETER, mine = true)))
    readerTagsRepository.stored shouldBe listOf(replaced)
    transactions.recorded.last() shouldBe Transaction(before = listOf(first), after = listOf(replaced))
  }

  @Test
  fun `a set of no name deletes the reader's tags, in one transaction`() {
    // Given
    val leasBookshelf = bookshelfOf(Membership(LEA, OWNER))
    copies.insert(copyOn(leasBookshelf, ROMANCE_DAWN))
    setTags(LEA, ROMANCE_DAWN, TagNames.of(listOf(MANGA)))
    val stored = readerTagsRepository.stored.single()

    // When
    val result = setTags(LEA, ROMANCE_DAWN, null)

    // Then
    result shouldBe Kept(emptyList())
    readerTagsRepository.stored shouldBe emptyList()
    transactions.recorded.last() shouldBe Transaction(before = listOf(stored), after = emptyList())
  }

  @Test
  fun `a set answers the other readers' tags beside the reader's`() {
    // Given
    val leasBookshelf = bookshelfOf(Membership(LEA, OWNER))
    copies.insert(copyOn(leasBookshelf, ROMANCE_DAWN))
    val tomsNames = TagNames.of(listOf(PIRATES)).shouldNotBeNull()
    readerTagsRepository.insert(ReaderTags(ReaderTagsId.new(), TOM, ROMANCE_DAWN, tomsNames, clock.instant()))

    // When
    val result = setTags(LEA, ROMANCE_DAWN, TagNames.of(listOf(MANGA)))

    // Then
    result.shouldBeInstanceOf<Kept>().tags shouldContainExactlyInAnyOrder listOf(
      HouseholdTag(MANGA, mine = true),
      HouseholdTag(PIRATES, mine = false),
    )
  }

  @Test
  fun `a set of no name answers the names other readers put, their tags still stored`() {
    // Given
    val leasBookshelf = bookshelfOf(Membership(LEA, OWNER))
    copies.insert(copyOn(leasBookshelf, ROMANCE_DAWN))
    val tomsNames = TagNames.of(listOf(MANGA)).shouldNotBeNull()
    val toms = ReaderTags(ReaderTagsId.new(), TOM, ROMANCE_DAWN, tomsNames, clock.instant())
    readerTagsRepository.insert(toms)
    setTags(LEA, ROMANCE_DAWN, TagNames.of(listOf(MANGA)))

    // When
    val result = setTags(LEA, ROMANCE_DAWN, null)

    // Then
    result shouldBe Kept(listOf(HouseholdTag(MANGA, mine = false)))
    readerTagsRepository.stored shouldBe listOf(toms)
  }

  private fun bookshelfOf(vararg memberships: Membership): Bookshelf =
    bookshelfOf(BookshelfId.new(), BookshelfName("Bibliothèque"), memberships.toList()).also { bookshelves.insert(it) }
}

private val LEA = ReaderId.new()

private val ROMANCE_DAWN = EditionId.new()

private val MANGA = TagName("manga")

private val A_PRETER = TagName("à prêter")

private val SAM = ReaderId.new()

private val PIRATES = TagName("pirates")

private val TOM = ReaderId.new()
